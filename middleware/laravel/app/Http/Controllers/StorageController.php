<?php
// ============================================================
// HCOS LARAVEL — StorageController.php // DATA_VAULT_CONTROL
// ============================================================

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use App\Models\UserQuota;

class StorageController extends Controller
{
    private string $kdbHost;

    public function __construct()
    {
        $this->kdbHost = config('hcos.kdb_host', 'http://q-core:5000');
    }

    /**
     * Speicher-Statistiken für einen Benutzer abrufen // DATA_ECHO
     */
    public function getStats(string $userId)
    {
        $response = Http::get("{$this->kdbHost}/.json", [
            'q' => "select sum size_change by user from storage_logs where user=`{$userId}",
        ]);

        $quota = UserQuota::where('user_id', $userId)->first();
        $usedPct = $quota && $quota->max_storage_bytes > 0
            ? ($quota->current_usage_bytes / $quota->max_storage_bytes) * 100
            : 0.0;

        return response()->json([
            'stats'    => $response->json(),
            'quota'    => $quota,
            'used_pct' => $usedPct,
        ]);
    }

    /**
     * Speicher-Limit für einen Benutzer anpassen (Admin) // CYBER_LIMIT_ADJUST
     */
    public function updateQuota(Request $request, string $userId)
    {
        $request->validate([
            'max_storage_gb' => 'required|integer|min:1|max:10000',
        ]);

        $maxBytes = $request->input('max_storage_gb') * 1024 * 1024 * 1024;

        UserQuota::updateOrCreate(
            ['user_id' => $userId],
            ['max_storage_bytes' => $maxBytes]
        );

        // kdb+ über Limit-Änderung informieren // Q-CORE_UPDATE_PROTOCOL
        Http::post("{$this->kdbHost}/update-quota", [
            'user_id'   => $userId,
            'max_bytes' => $maxBytes,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Quota aktualisiert // Cyber-Limit angepasst.',
        ]);
    }
}
