"use client";

import { updateReferenceWeight } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFormStatus, useFormState } from "react-dom";

function SubmitButton() {
    const { pending } = useFormStatus();
    return <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Set Baseline"}</Button>;
}

export function OnboardingForm() {
    const [state, formAction] = useFormState(updateReferenceWeight, null);

    return (
        <form action={formAction} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="weight">Current Weight (kg)</Label>
                <Input type="number" step="0.1" name="weight" id="weight" required placeholder="e.g. 75.5" />
            </div>
            {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
            <SubmitButton />
        </form>
    );
}
