<?php

namespace App\Http\Controllers;

use App\Models\Incident;
use App\Support\JigawaGeoFence;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class IncidentController extends Controller
{
    /**
     * Agent reports an incident from the field.
     */
    public function store(Request $request)
    {
        $validatedData = $request->validate([
            'ward_id'             => 'required|exists:wards,id',
            'type'                => 'required|in:violence,material_delay,intimidation,other',
            'description'         => 'nullable|string|max:1000',
            'evidence_image'      => 'nullable|file|mimes:jpeg,jpg,png|max:5120',
            'evidence_image_path' => 'nullable|url',
            'latitude'            => 'required|numeric',
            'longitude'           => 'required|numeric',
        ]);

        if ((int) $request->user()->ward_id !== (int) $validatedData['ward_id']) {
            return response()->json([
                'status' => 'error',
                'message' => 'Incident ward does not match the authenticated agent assignment.'
            ], 403);
        }

        if (!JigawaGeoFence::contains((float) $validatedData['latitude'], (float) $validatedData['longitude'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Incident coordinates fall outside Jigawa State boundaries.'
            ], 422);
        }

        $evidenceImagePath = $request->hasFile('evidence_image')
            ? url(Storage::url($request->file('evidence_image')->store('incidents', 'public')))
            : ($validatedData['evidence_image_path'] ?? null);

        try {
            $incident = Incident::create([
                'user_id'             => $request->user()->id,
                'ward_id'             => $validatedData['ward_id'],
                'type'                => $validatedData['type'],
                'description'         => $validatedData['description'] ?? null,
                'evidence_image_path' => $evidenceImagePath,
                'latitude'            => $validatedData['latitude'],
                'longitude'           => $validatedData['longitude'],
                'status'              => 'open',
            ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Incident reported successfully. Response team alerted.',
                'data'    => $incident
            ], 201);

        } catch (\Exception $e) {
            Log::error('Incident reporting failed: ' . $e->getMessage());
            return response()->json([
                'status'  => 'error',
                'message' => 'Failed to report incident.'
            ], 500);
        }
    }

    /**
     * War Room fetches active incidents.
     */
    public function getActiveIncidents()
    {
        $incidents = Incident::with(['user', 'ward'])
            ->whereIn('status', ['open', 'dispatched'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $incidents
        ], 200);
    }

    public function dispatch(string $id)
    {
        $incident = Incident::findOrFail($id);

        if ($incident->status === 'resolved') {
            return response()->json([
                'status' => 'error',
                'message' => 'Resolved incidents cannot be dispatched again.',
            ], 400);
        }

        $incident->update([
            'status' => 'dispatched',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Incident dispatched successfully.',
            'data' => $incident->fresh(['user', 'ward']),
        ], 200);
    }
}