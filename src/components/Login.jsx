import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Navbar from "./templates/Navbar";
import { login } from "./templates/api";
import { btn } from "./Ui";

const schema = yup.object().shape({
  username: yup.string().required("نام کاربری را وارد کنید"),
  password: yup
    .string()
    .min(6, "حداقل ۶ کاراکتر")
    .required("رمز عبور را وارد کنید"),
});
const fields = [
  ["username", "نام کاربری", "text"],
  ["password", "رمز عبور", "password"],
];

export default function Login() {
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      await login(data);
      navigate("/admin", { replace: true });
    } catch {
      setServerError("ورود ناموفق بود");
    }
  };

  return (
    <div>
      <Navbar />
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center px-4 py-24"
      >
        <div className="grid w-full max-w-3xl overflow-hidden rounded-3xl bg-[#192167] md:grid-cols-[2fr_3fr]">
          <h1 className="flex items-center justify-center bg-[#EB5B00] p-10 text-4xl font-bold">
            فرتاکی شو
          </h1>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5 p-8"
          >
            {fields.map(([name, label, type]) => (
              <label key={name} className="block space-y-2">
                <span className="font-bold">{label}</span>
                <input
                  type={type}
                  {...register(name)}
                  className="w-full rounded-xl border-2 border-[#384197] bg-[#0c134f] p-4 outline-0 focus:border-[#FFCC00]"
                />
                <span className="block text-sm text-red-400">
                  {errors[name]?.message}
                </span>
              </label>
            ))}
            {serverError && (
              <p role="alert" className="text-red-400">
                {serverError}
              </p>
            )}
            <button type="submit" className={`${btn} w-full`}>
              ورود
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
