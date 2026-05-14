<?php

namespace App\Support;

class JigawaGeoFence
{
    private static ?array $polygons = null;

    public static function contains(float $latitude, float $longitude): bool
    {
        $polygons = self::loadPolygons();

        foreach ($polygons as $polygon) {
            if (!isset($polygon[0]) || !self::pointInRing($latitude, $longitude, $polygon[0])) {
                continue;
            }

            $isInsideHole = false;

            for ($ringIndex = 1; $ringIndex < count($polygon); $ringIndex++) {
                if (self::pointInRing($latitude, $longitude, $polygon[$ringIndex])) {
                    $isInsideHole = true;
                    break;
                }
            }

            if (!$isInsideHole) {
                return true;
            }
        }

        return false;
    }

    private static function loadPolygons(): array
    {
        if (self::$polygons !== null) {
            return self::$polygons;
        }

        $geoJsonPath = config('election.jigawa_geojson_path', resource_path('geodata/jigawa-adm1.geojson'));

        if (!is_string($geoJsonPath) || !is_file($geoJsonPath)) {
            self::$polygons = [];
            return self::$polygons;
        }

        $decodedGeoJson = json_decode((string) file_get_contents($geoJsonPath), true);

        if (!is_array($decodedGeoJson) || !isset($decodedGeoJson['geometry']['type'], $decodedGeoJson['geometry']['coordinates'])) {
            self::$polygons = [];
            return self::$polygons;
        }

        $geometryType = $decodedGeoJson['geometry']['type'];
        $coordinates = $decodedGeoJson['geometry']['coordinates'];

        if ($geometryType === 'Polygon') {
            self::$polygons = [$coordinates];
            return self::$polygons;
        }

        if ($geometryType === 'MultiPolygon') {
            self::$polygons = $coordinates;
            return self::$polygons;
        }

        self::$polygons = [];
        return self::$polygons;
    }

    private static function pointInRing(float $latitude, float $longitude, array $ring): bool
    {
        if (count($ring) < 3) {
            return false;
        }

        $inside = false;
        $vertexCount = count($ring);

        for ($current = 0, $previous = $vertexCount - 1; $current < $vertexCount; $previous = $current++) {
            $currentVertex = $ring[$current];
            $previousVertex = $ring[$previous];

            if (!isset($currentVertex[0], $currentVertex[1], $previousVertex[0], $previousVertex[1])) {
                continue;
            }

            $currentLng = (float) $currentVertex[0];
            $currentLat = (float) $currentVertex[1];
            $previousLng = (float) $previousVertex[0];
            $previousLat = (float) $previousVertex[1];

            $deltaLat = $previousLat - $currentLat;

            if ($deltaLat === 0.0) {
                continue;
            }

            $intersects = (($currentLat > $latitude) !== ($previousLat > $latitude))
                && ($longitude < (($previousLng - $currentLng) * ($latitude - $currentLat) / $deltaLat) + $currentLng);

            if ($intersects) {
                $inside = !$inside;
            }
        }

        return $inside;
    }
}