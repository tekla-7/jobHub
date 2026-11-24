import {ReactNode, useState} from "react";
import {z} from "zod";
import {useAppDispatch, useAppSelector} from "../../store/hooks";
import {useMutation, useQueryClient} from "@tanstack/react-query";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {
    changePassword,
    deleteAccount,
    updateEmail,
    updateName
} from "./api";
import {logout, setUser} from "../../store/user-slice";
import getErrorMessage from "../../shared/utils/errorMessage";
import FormField from "../../shared/components/FormField";
import {useNavigate} from "react-router-dom";
import {PATHS} from "../../routes/paths";
import Modal from "../../shared/components/Modal";
import PageHeader from "../../shared/components/PageHeader";

function Card({
                  title,
                  hint,
                  children
              }: {
    title: string;
    hint?: string;
    children: ReactNode;
}) {
    return (
        <section className="mb-4 rounded-[10px] border border-[#E4E7EC] bg-white p-6">
            <h2 className="text-[15px] font-bold">{title}</h2>
            {hint && (
                <p className="mb-4 mt-0.5 text-[12.5px] text-[#667085]">
                    {hint}
                </p>
            )}
            {!hint && <div className="mb-4"/>}
            {children}
        </section>
    );
}

const primary =
    "rounded-lg bg-[#28508E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3E70] disabled:opacity-60";

const ok = (msg: string) => (
    <p role="status" className="mt-3 text-[13px] font-medium text-[#12805C]">
        {msg}
    </p>
);

const fail = (msg: string) => (
    <p role="alert" className="mb-3 rounded-lg bg-[#FBE7E4] px-3 py-2.5 text-[13px] text-[#C0392B]">
        {msg}
    </p>
);

const nameSchema = z.object({
    name: z.string().trim().min(2, "Enter your name"),
    password: z.string().min(1, "Enter your current password"),
});

type NameValues = z.infer<typeof nameSchema>;

function NameForm() {
    const user = useAppSelector((s) => s.auth.user);
    const dispatch = useAppDispatch();

    const {
        register,
        handleSubmit,
        reset,
        formState: {errors}
    } = useForm<NameValues>({
        resolver: zodResolver(nameSchema),
        defaultValues: {
            name: user?.name ?? "",
            password: ""
        }
    });

    const save = useMutation({
        mutationFn: updateName,
        onSuccess: (data) => {
            if (data.user) {
                dispatch(setUser(data.user));
            }

            reset({
                name: data.user?.name ?? "",
                password: ""
            });
        }
    });

    return (
        <Card title="Name" hint="Change your account name.">
            <form
                onSubmit={handleSubmit((v) => save.mutate(v))}
                noValidate
                className="max-w-[420px]"
            >
                {save.isError && fail(getErrorMessage(save.error))}

                <FormField
                    label="Full name"
                    autoComplete="name"
                    error={errors.name?.message}
                    {...register("name")}
                />

                <FormField
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    error={errors.password?.message}
                    {...register("password")}
                />

                <button
                    type="submit"
                    disabled={save.isPending}
                    className={primary}
                >
                    {save.isPending ? "Saving…" : "Update name"}
                </button>

                {save.isSuccess && ok("Name updated successfully.")}
            </form>
        </Card>
    );
}


const emailSchema = z.object({
    email: z.string().email("Enter a valid email"),
    password: z.string().min(1, "Enter your current password"),
});

type EmailValues = z.infer<typeof emailSchema>;

function EmailForm() {
    const user = useAppSelector((s) => s.auth.user);

    const {
        register,
        handleSubmit,
        reset,
        formState: {errors}
    } = useForm<EmailValues>({
        resolver: zodResolver(emailSchema),
        defaultValues: {
            email: user?.email ?? "",
            password: ""
        }
    });

    const save = useMutation({
        mutationFn: updateEmail,
        onSuccess: () => {
            reset({
                email: user?.email ?? "",
                password: ""
            });
        }
    });

    return (
        <Card title="Email" hint="Change the email you use to log in.">
            <form
                onSubmit={handleSubmit((v) => save.mutate(v))}
                noValidate
                className="max-w-[420px]"
            >
                {save.isError && fail(getErrorMessage(save.error))}

                <FormField
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register("email")}
                />

                <FormField
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    error={errors.password?.message}
                    {...register("password")}
                />

                <button
                    type="submit"
                    disabled={save.isPending}
                    className={primary}
                >
                           {save.isPending ? "Saving…" : "Update email"}
                </button>

                {save.isSuccess && ok("Email updated successfully.")}
            </form>
        </Card>
    );
}


const passwordSchema = z
    .object({
        currentPassword: z.string().min(1, "Enter your current password"),
        newPassword: z.string().min(8, "At least 8 characters"),
        confirmPassword: z.string().min(1, "Repeat the new password")
    })
    .refine(
        (d) => d.newPassword === d.confirmPassword,
        {
            path: ["confirmPassword"],
            message: "Passwords do not match"
        }
    );

type PasswordValues = z.infer<typeof passwordSchema>;

function PasswordForm() {
    const {
        register,
        handleSubmit,
        reset,
        formState: {errors}
    } = useForm<PasswordValues>({
        resolver: zodResolver(passwordSchema)
    });

    const save = useMutation({
        mutationFn: changePassword,
        onSuccess: () => reset()
    });

    return (
        <Card title="Password" hint="Use at least 8 characters.">
            <form
                onSubmit={handleSubmit((v) =>
                    save.mutate({
                        currentPassword: v.currentPassword,
                        newPassword: v.newPassword
                    })
                )}
                noValidate
                className="max-w-[420px]"
            >
                {save.isError && fail(getErrorMessage(save.error))}

                <FormField
                    label="Current password"
                    type="password"
                    autoComplete="current-password"
                    error={errors.currentPassword?.message}
                    {...register("currentPassword")}
                />

                <FormField
                    label="New password"
                    type="password"
                    autoComplete="new-password"
                    error={errors.newPassword?.message}
                    {...register("newPassword")}
                />

                <FormField
                    label="Repeat new password"
                    type="password"
                    autoComplete="new-password"
                    error={errors.confirmPassword?.message}
                    {...register("confirmPassword")}
                />

                <button
                    type="submit"
                    disabled={save.isPending}
                    className={primary}
                >
                    {save.isPending ? "Updating…" : "Update password"}
                </button>

                {save.isSuccess && ok("Password updated.")}
            </form>
        </Card>
    );
}


function DeleteAccount() {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState("");

    const dispatch = useAppDispatch();
    const qc = useQueryClient();
    const navigate = useNavigate();

    const memberships = useAppSelector(
        (s) => s.auth.user?.memberships.length ?? 0
    );

    const remove = useMutation({
        mutationFn: deleteAccount,
        onSuccess: () => {
            dispatch(logout());
            qc.clear();
            navigate(PATHS.home, {replace: true});
        }
    });

    const close = () => {
        setOpen(false);
        setText("");
        remove.reset();
    };

    return (
        <section className="rounded-[10px] border border-[#F3C9C4] bg-white p-6">
            <h2 className="text-[15px] font-bold text-[#C0392B]">
                Delete account
            </h2>

            <p className="mb-4 mt-0.5 max-w-[560px] text-[12.5px] text-[#667085]">
                Permanently remove your profile, applications and saved jobs.
                This can't be undone.
            </p>

            <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-lg border border-[#C0392B] bg-white px-4 py-2.5 text-sm font-semibold text-[#C0392B] hover:bg-[#FBE7E4]"
            >
                Delete my account
            </button>

            <Modal open={open} onClose={close} title="Delete account">
                <h2 className="text-[17px] font-bold">
                    Delete your account?
                </h2>

                <p className="mt-2 text-sm text-[#667085]">
                    This permanently removes your profile, applications and saved jobs.
                    {memberships > 0 &&
                        " You belong to a company — transfer ownership or leave it first if the server requires that."}
                </p>

                <label
                    htmlFor="confirm-delete"
                    className="mb-1.5 mt-4 block text-[13px] font-semibold"
                >
                    Type DELETE to confirm
                </label>

                <input
                    id="confirm-delete"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    autoComplete="off"
                    className="w-full rounded-lg border border-[#E4E7EC] px-3 py-2.5 text-sm outline-none focus:border-[#C0392B]"
                />

                {remove.isError && (
                    <div role="alert" className="mt-3 rounded-lg bg-[#FBE7E4] px-3 py-2.5 text-[13px] text-[#C0392B]">
                        {getErrorMessage(remove.error)}
                    </div>
                )}

                <div className="mt-5 flex justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={close}
                        className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-2.5 text-sm font-semibold hover:bg-[#F8F9FB]"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={() => remove.mutate()}
                        disabled={text !== "DELETE" || remove.isPending}
                        className="rounded-lg bg-[#C0392B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a53024] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {remove.isPending ? "Deleting…" : "Delete account"}
                    </button>
                </div>
            </Modal>
        </section>
    );
}


export default function SettingsPage() {
    return (
        <div className="mx-auto max-w-[760px]">
            <PageHeader title="Settings"/>

            <NameForm/>

            <EmailForm/>

            <PasswordForm/>

            <DeleteAccount/>
        </div>
    );
}
