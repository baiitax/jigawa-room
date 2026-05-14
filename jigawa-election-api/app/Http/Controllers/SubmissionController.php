<?php

namespace App\Http\Controllers;

use App\Models\Submission;
use App\Support\JigawaGeoFence;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class SubmissionController extends Controller
{
    /**
     * Store a newly captured EC8A result from the field.
     */
    public function store(Request $request)
    {
        // 1. Strict Validation
        $validatedData = $request->validate([
            'ward_id'             => 'required|exists:wards,id',
            'polling_unit_name'   => 'required|string|max:255',
            'registered_voters'   => 'required|integer|min:0',
            'accredited_voters'   => 'required|integer|min:0|lte:registered_voters', // Cannot exceed registered
            'party_a_votes'       => 'required|integer|min:0',
            'party_b_votes'       => 'required|integer|min:0',
            'ec8a_image'          => 'required_without:ec8a_image_path|file|mimes:jpeg,jpg,png|max:5120',
            'ec8a_image_path'     => 'required_without:ec8a_image|url',
            'latitude'            => 'required|numeric',
            'longitude'           => 'required|numeric',
        ]);

        // Optional: Ensure total votes do not exceed accredited voters
        $totalVotes = $validatedData['party_a_votes'] + $validatedData['party_b_votes'];
        if ($totalVotes > $validatedData['accredited_voters']) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Total votes cannot exceed accredited voters.'
            ], 422);
        }

        if ((int) $request->user()->ward_id !== (int) $validatedData['ward_id']) {
            return response()->json([
                'status' => 'error',
                'message' => 'Submission ward does not match the authenticated agent assignment.'
            ], 403);
        }

        if (!JigawaGeoFence::contains((float) $validatedData['latitude'], (float) $validatedData['longitude'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Submission coordinates fall outside Jigawa State boundaries.'
            ], 422);
        }

        $ec8aImagePath = $request->hasFile('ec8a_image')
            ? url(Storage::url($request->file('ec8a_image')->store('submissions', 'public')))
            : $validatedData['ec8a_image_path'];

        try {
            // 2. Save to Database
            $submission = Submission::create([
                'user_id'             => $request->user()->id, // Pulled securely from the Sanctum token
                'ward_id'             => $validatedData['ward_id'],
                'polling_unit_name'   => $validatedData['polling_unit_name'],
                'registered_voters'   => $validatedData['registered_voters'],
                'accredited_voters'   => $validatedData['accredited_voters'],
                'party_a_votes'       => $validatedData['party_a_votes'],
                'party_b_votes'       => $validatedData['party_b_votes'],
                'ec8a_image_path'     => $ec8aImagePath,
                'latitude'            => $validatedData['latitude'],
                'longitude'           => $validatedData['longitude'],
                'status'              => 'pending', // Default status waiting for War Room approval
            ]);

            return response()->json([
                'status'  => 'success',
                'message' => 'EC8A Result submitted successfully and is pending verification.',
                'data'    => $submission
            ], 201);

        } catch (\Exception $e) {
            Log::error('Submission failed: ' . $e->getMessage());
            
            return response()->json([
                'status'  => 'error',
                'message' => 'Failed to process submission. Please try again.'
            ], 500);
        }
    }
    
    /**
     * Fetch submissions for the Supervisor War Room (Pending Verification)
     */
    public function getPendingSubmissions()
    {
        // Supervisors need to see the pending submissions with the associated Agent and Ward info
        $submissions = Submission::with(['user', 'ward'])
            ->where('status', 'pending')
            ->orderBy('created_at', 'asc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $submissions
        ], 200);
    }

    /**
     * Verify or Flag a submission (War Room Supervisor Only)
     */
    public function verify(Request $request, $id)
    {
        // 1. Validate the supervisor's action
        $request->validate([
            'status' => 'required|in:verified,flagged',
            'notes'  => 'nullable|string' // Optional notes if they flag it
        ]);

        // 2. Find the submission
        $submission = Submission::findOrFail($id);

        if ($submission->status === 'verified') {
            return response()->json([
                'status'  => 'error',
                'message' => 'This submission has already been verified.'
            ], 400);
        }

        // 3. Update the submission
        $submission->update([
            'status'      => $request->status,
            'verified_by' => $request->user()->id, // The supervisor's ID
            'verified_at' => now(),
        ]);

        // NOTE: In a production environment, this is where you would trigger 
        // a Supabase Realtime broadcast or Laravel Event to update the Executive Dashboard instantly.

        return response()->json([
            'status'  => 'success',
            'message' => 'Submission marked as ' . $request->status,
            'data'    => $submission
        ], 200);
    }
}