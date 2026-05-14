<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    /**
     * Handle Agent/User Login and Device Binding
     */
    public function login(Request $request)
    {
        // 1. Validate the incoming request payload
        $request->validate([
            'agent_id'    => 'required|string',
            'pin'         => 'required|string',
            'device_uuid' => 'required|string', // Sent by React Native (e.g., via expo-application or react-native-device-info)
        ]);

        // 2. Locate the user
        $user = User::where('agent_id', $request->agent_id)->first();

        if (!$user || !$user->is_active) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Invalid credentials or inactive account.'
            ], 401);
        }

        // 3. Verify the PIN (Assumes PIN was hashed when uploaded via CSV)
        if (!Hash::check($request->pin, $user->pin)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Invalid credentials.'
            ], 401);
        }

        // 4. HARDWARE LOCKING: The Core Security Engine
        if (is_null($user->device_uuid)) {
            // SCENARIO A: First-time login. Bind this device to the agent permanently.
            $user->device_uuid = $request->device_uuid;
            $user->save();
        } elseif ($user->device_uuid !== $request->device_uuid) {
            // SCENARIO B: UUID mismatch. Someone is trying to log in from an unauthorized phone.
            // (Optional enhancement: Trigger an alert to the War Room here)
            return response()->json([
                'status'  => 'security_breach',
                'message' => 'CRITICAL: Unauthorized device detected. Access denied. Please contact the War Room Admin.'
            ], 403);
        }

        // 5. Issue the secure Sanctum Token
        $token = $user->createToken('election_app_token')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Authentication successful.',
            'data'   => [
                'token' => $token,
                'user'  => [
                    'id'       => $user->id,
                    'name'     => $user->name,
                    'agent_id' => $user->agent_id,
                    'role'     => $user->role,
                    'ward_id'  => $user->ward_id,
                ]
            ]
        ], 200);
    }

    /**
     * Handle War Room supervisor/admin login.
     */
    public function webLogin(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !$user->is_active || !$user->password || !Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid email or password.',
            ], 401);
        }

        if (!$user->hasRole('supervisor', 'admin')) {
            return response()->json([
                'status' => 'error',
                'message' => 'This account is not authorized for the War Room portal.',
            ], 403);
        }

        $token = $user->createToken('war_room_portal')->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'War Room authentication successful.',
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                ],
            ],
        ], 200);
    }

    /**
     * Handle Logout and Token Revocation
     */
    public function logout(Request $request)
    {
        // Revoke the token that was used to authenticate the current request
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Logged out successfully.'
        ], 200);
    }
}