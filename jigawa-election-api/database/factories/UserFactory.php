<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => static::$password ??= Hash::make('password'),
            'role' => 'agent',
            'is_active' => true,
            'remember_token' => Str::random(10),
        ];
    }

    public function agent(?int $wardId = null): static
    {
        return $this->state(fn (array $attributes) => [
            'agent_id' => 'JIG-' . strtoupper(fake()->lexify('???')) . '-' . fake()->numerify('###'),
            'pin' => Hash::make('123456'),
            'role' => 'agent',
            'ward_id' => $wardId,
        ]);
    }

    public function supervisor(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'supervisor',
            'agent_id' => null,
            'pin' => null,
        ]);
    }
}
