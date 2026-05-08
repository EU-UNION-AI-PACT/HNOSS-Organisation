<?php
// ============================================================
// HCOS LARAVEL — UserQuota Model // DIGITAL_IDENTITY
// ============================================================

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserQuota extends Model
{
    protected $table = 'user_quotas';

    protected $fillable = [
        'user_id',
        'max_storage_bytes',
        'current_usage_bytes',
        'culture_tag',
        'region',
    ];

    protected $casts = [
        'max_storage_bytes'   => 'int',
        'current_usage_bytes' => 'int',
    ];
}
