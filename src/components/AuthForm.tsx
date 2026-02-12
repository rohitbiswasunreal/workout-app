"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { login, register } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface AuthFormProps {
    mode: "login" | "register";
}

function SubmitButton({ mode }: { mode: "login" | "register" }) {
    const { pending } = useFormStatus();
    return (
        <Button className="w-full" type="submit" disabled={pending}>
            {pending ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
        </Button>
    );
}

export function AuthForm({ mode }: AuthFormProps) {
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setError(null);
        const action = mode === "login" ? login : register;

        // We wrap this in a try/catch or handle the return value
        // The server action returns { error: string } if it fails
        const result = await action(null, formData);

        if (result?.error) {
            setError(result.error);
        }
        // If successful, the action redirects, so we don't need to do anything here
    }

    return (
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle>{mode === "login" ? "Welcome Back" : "Create Account"}</CardTitle>
                <CardDescription>
                    {mode === "login"
                        ? "Enter your credentials to access your account"
                        : "Enter your details to create a new account"}
                </CardDescription>
            </CardHeader>
            <form action={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" name="username" placeholder="johndoe" required minLength={3} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" required minLength={6} />
                    </div>
                    {error && <p className="text-sm text-destructive">{error}</p>}
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                    <SubmitButton mode={mode} />
                    <div className="text-sm text-muted-foreground text-center">
                        {mode === "login" ? (
                            <>
                                Don&apos;t have an account?{" "}
                                <Link href="/register" className="text-primary hover:underline">
                                    Register
                                </Link>
                            </>
                        ) : (
                            <>
                                Already have an account?{" "}
                                <Link href="/login" className="text-primary hover:underline">
                                    Login
                                </Link>
                            </>
                        )}
                    </div>
                </CardFooter>
            </form>
        </Card>
    );
}
