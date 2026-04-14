<?php

namespace App\Http\Controllers;

use App\Models\Surprise;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class SurpriseController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'relationship' => 'required|string|max:255',
            'unlock_time' => 'required|date',
            'plan' => 'required|string|in:free,premium',
            'secret_note' => 'nullable|string',
            'bg_music' => 'nullable|string',
            'images' => 'required|array|min:1|max:6',
            'images.*' => 'required|string',
        ]);

        $surprise = Surprise::create($validated);

        return response()->json($surprise, 201);
    }

    public function show(Surprise $surprise): JsonResponse
    {
        return response()->json($surprise);
    }

    public function latest(): JsonResponse
    {
        $surprise = Surprise::orderBy('created_at', 'desc')->first();

        if (! $surprise) {
            return response()->json(['message' => 'No surprise found.'], 404);
        }

        return response()->json($surprise);
    }
}
