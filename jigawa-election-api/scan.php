\ = false;
for (\ = 8.2; \ <= 10.5; \ += 0.1) {
    for (\ = 11.0; \ <= 13.0; \ += 0.1) {
        if (App\Support\JigawaGeoFence::contains(\, \)) {
            echo "Found: Lat \, Lon \\n";
            \ = true;
            break 2;
        }
    }
}
if (!\) echo "none\n";
