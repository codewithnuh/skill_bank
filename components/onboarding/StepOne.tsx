import { ProfileFormData } from "@/types/onboarding";
import { Field, ErrorBanner, Spinner, inputClass } from "./ui";

interface Props {
    user: any; // User resource from Clerk
    profileForm: ProfileFormData;
    onChange: (data: ProfileFormData) => void;
    onSubmit: () => void;
    isSubmitting: boolean;
    error: string | null;
}

export default function StepOne({
    user,
    profileForm,
    onChange,
    onSubmit,
    isSubmitting,
    error,
}: Props) {
    const handleChange = (field: keyof ProfileFormData, value: string) => {
        onChange({ ...profileForm, [field]: value });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-2xl border border-stone-100">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-stone-200">
                    {user?.imageUrl ? (
                        <img
                            src={user.imageUrl}
                            alt={user.fullName || "User"}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl">
                            👋
                        </div>
                    )}
                </div>
                <div>
                    <h2 className="font-bold text-stone-800">
                        Welcome, {user?.firstName || "Neighbor"}!
                    </h2>
                    <p className="text-sm text-stone-500">
                        Let's get your profile set up.
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <Field label="Neighborhood" required>
                        <input
                            type="text"
                            placeholder="e.g. Silver Lake"
                            className={inputClass}
                            value={profileForm.neighborhood}
                            onChange={(e) => handleChange("neighborhood", e.target.value)}
                        />
                    </Field>
                    <Field label="City" required>
                        <input
                            type="text"
                            placeholder="e.g. Los Angeles"
                            className={inputClass}
                            value={profileForm.city}
                            onChange={(e) => handleChange("city", e.target.value)}
                        />
                    </Field>
                </div>

                <Field label="Zip Code" required>
                    <input
                        type="text"
                        placeholder="90026"
                        className={inputClass}
                        value={profileForm.zipCode}
                        onChange={(e) => handleChange("zipCode", e.target.value)}
                    />
                </Field>

                <Field label="Bio" hint="Tell neighbors what you're about">
                    <textarea
                        rows={3}
                        placeholder="I love gardening and helping with tech support..."
                        className={`${inputClass} resize-none`}
                        value={profileForm.bio}
                        onChange={(e) => handleChange("bio", e.target.value)}
                    />
                </Field>
            </div>

            <ErrorBanner message={error} />

            <button
                type="button"
                onClick={onSubmit}
                disabled={isSubmitting}
                className="
          w-full py-4 rounded-xl font-bold text-white text-sm
          bg-stone-800 hover:bg-stone-900
          disabled:opacity-50 disabled:cursor-not-allowed
          active:scale-[0.98] transition-all duration-150
          flex items-center justify-center gap-2
        "
            >
                {isSubmitting ? (
                    <>
                        <Spinner /> Saving Your Story...
                    </>
                ) : (
                    "Save & Continue →"
                )}
            </button>
        </div>
    );
}
