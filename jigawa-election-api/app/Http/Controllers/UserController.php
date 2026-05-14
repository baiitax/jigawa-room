<?php

namespace App\Http\Controllers;

use App\Models\Lga;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * List all users with optional role/search filters.
     */
    public function index(Request $request)
    {
        $users = User::with(['ward.lga'])
            ->when($request->role, fn($q, $role) => $q->where('role', $role))
            ->when($request->search, fn($q, $s) =>
                $q->where(function ($inner) use ($s) {
                    $inner->where('name', 'like', "%{$s}%")
                          ->orWhere('email', 'like', "%{$s}%")
                          ->orWhere('agent_id', 'like', "%{$s}%");
                })
            )
            ->orderByRaw("FIELD(role, 'admin', 'supervisor', 'executive', 'agent')")
            ->orderBy('name')
            ->get()
            ->map(fn(User $u) => [
                'id'         => $u->id,
                'name'       => $u->name,
                'email'      => $u->email,
                'agent_id'   => $u->agent_id,
                'role'       => $u->role,
                'is_active'  => $u->is_active,
                'ward_id'    => $u->ward_id,
                'ward_name'  => $u->ward?->name,
                'lga_name'   => $u->ward?->lga?->name,
                'created_at' => $u->created_at,
            ]);

        return response()->json(['status' => 'success', 'data' => $users]);
    }

    /**
     * Create a new user.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'      => 'required|string|max:255',
            'role'      => 'required|in:agent,supervisor,admin,executive',
            'email'     => 'required_if:role,admin,supervisor,executive|nullable|email|unique:users,email',
            'password'  => 'required_if:role,admin,supervisor,executive|nullable|string|min:8',
            'agent_id'  => 'required_if:role,agent|nullable|string|unique:users,agent_id',
            'pin'       => 'required_if:role,agent|nullable|digits:6',
            'ward_id'   => 'nullable|exists:wards,id',
            'is_active' => 'boolean',
        ]);

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        }

        if (!empty($data['pin'])) {
            $data['pin'] = Hash::make($data['pin']);
        }

        $data['is_active'] = $data['is_active'] ?? true;

        $user = User::create($data);

        return response()->json([
            'status'  => 'success',
            'message' => 'User created successfully.',
            'data'    => $this->formatUser($user->load('ward.lga')),
        ], 201);
    }

    /**
     * Update an existing user.
     */
    public function update(Request $request, int $id)
    {
        $user = User::findOrFail($id);

        $data = $request->validate([
            'name'      => 'sometimes|required|string|max:255',
            'role'      => 'sometimes|required|in:agent,supervisor,admin,executive',
            'email'     => ['sometimes', 'nullable', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'password'  => 'sometimes|nullable|string|min:8',
            'agent_id'  => ['sometimes', 'nullable', 'string', Rule::unique('users', 'agent_id')->ignore($user->id)],
            'pin'       => 'sometimes|nullable|digits:6',
            'ward_id'   => 'sometimes|nullable|exists:wards,id',
            'is_active' => 'sometimes|boolean',
        ]);

        if (!empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        if (!empty($data['pin'])) {
            $data['pin'] = Hash::make($data['pin']);
        } else {
            unset($data['pin']);
        }

        $user->update($data);

        return response()->json([
            'status'  => 'success',
            'message' => 'User updated successfully.',
            'data'    => $this->formatUser($user->fresh('ward.lga')),
        ]);
    }

    /**
     * Toggle a user's active status.
     * An admin cannot deactivate their own account.
     */
    public function toggleActive(Request $request, int $id)
    {
        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'status'  => 'error',
                'message' => 'You cannot deactivate your own account.',
            ], 400);
        }

        $user->update(['is_active' => !$user->is_active]);

        return response()->json([
            'status'  => 'success',
            'message' => $user->is_active ? 'User activated.' : 'User deactivated.',
            'data'    => $this->formatUser($user->fresh('ward.lga')),
        ]);
    }

    /**
     * Reset a field agent's device UUID so they can re-bind on next login.
     */
    public function resetDevice(int $id)
    {
        $user = User::where('id', $id)->where('role', 'agent')->firstOrFail();
        $user->update(['device_uuid' => null]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Device binding cleared. Agent may re-bind on next login.',
        ]);
    }

    /**
     * Return all LGAs with their wards for use in form selectors.
     */
    public function wards()
    {
        $lgas = Lga::with('wards:id,lga_id,name')
            ->orderBy('name')
            ->get(['id', 'name']);

        return response()->json(['status' => 'success', 'data' => $lgas]);
    }

    // -------------------------------------------------------------------------

    private function formatUser(User $user): array
    {
        return [
            'id'         => $user->id,
            'name'       => $user->name,
            'email'      => $user->email,
            'agent_id'   => $user->agent_id,
            'role'       => $user->role,
            'is_active'  => $user->is_active,
            'ward_id'    => $user->ward_id,
            'ward_name'  => $user->ward?->name,
            'lga_name'   => $user->ward?->lga?->name,
            'created_at' => $user->created_at,
        ];
    }
}
