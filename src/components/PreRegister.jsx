import { useForm } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import Navbar from "./templates/Navbar";
import { wrap, btn, panel } from "./Ui";
import { addRegistration } from "./templates/api";

const toEnglishDigits = (v) =>
  v?.replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 15);

const schema = yup.object().shape({
  name: yup.string().required("نام الزامی است"),
  number: yup
    .string()
    .transform(toEnglishDigits)
    .required("شماره تلفن الزامی است")
    .matches(/^09\d{9}$/, "شماره تلفن باید با 09 شروع شود و 11 رقم باشد"),
  level: yup.string().required("مقطع تحصیلی الزامی است"),
  nationalCode: yup
    .string()
    .transform(toEnglishDigits)
    .required("کد ملی الزامی است")
    .matches(/^\d{10}$/, "کد ملی باید 10 رقم باشد"),
  address: yup.string().required("آدرس الزامی است"),
});

const fields = [
  ["name", "نام و نام خانوادگی", "text"],
  ["number", "شماره تلفن", "tel"],
  ["level", "مقطع تحصیلی", "text"],
  ["nationalCode", "کد ملی", "text"],
  ["address", "آدرس", "text"],
];

export default function PreRegister() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) });

  const onFormSubmit = async (data) => {
    try {
      await addRegistration(data);
      reset();
      alert("پیش ثبت نام شما ثبت شد.");
    } catch (e) {
      alert(
        e.status === 409
          ? "با این کد ملی قبلاً درخواست ثبت شده است."
          : "ارسال ممکن نشد.",
      );
    }
  };

  return (
    <div>
      <Navbar />
      <main dir="rtl" className={`${wrap} mt-15 py-24`}>
        <div className={`${panel} grid overflow-hidden lg:grid-cols-[2fr_3fr]`}>
          <section className="space-y-6 bg-[#EB5B00] p-8 md:p-12">
            <h1 className="text-4xl font-bold">پیش ثبت نام</h1>
            <p className="text-2xl font-bold">دبستان فرتاک</p>
            <p className="leading-10">
              پیش ثبت نام برای دریافت مشاوره حضوری یا تلفنی است. اگر توضیحات ما
              در سایت پاسخ سؤالات شما نبود، می‌توانید از این قسمت با ما ارتباط
              بگیرید. در صورت تمایل اطلاعات مشخص‌شده را تکمیل و ارسال کنید تا
              همکاران ما در اولین فرصت با شما تماس بگیرند.
            </p>
          </section>
          <form
            onSubmit={handleSubmit(onFormSubmit)}
            noValidate
            className="grid content-start gap-5 p-8 md:grid-cols-2 md:p-12"
          >
            {fields.map(([name, label, type]) => (
              <label
                key={name}
                className={`block space-y-2 ${name === "address" ? "md:col-span-2" : ""}`}
              >
                <span className="font-bold">{label}</span>
                <input
                  type={type}
                  {...register(name)}
                  aria-invalid={!!errors[name]}
                  className="w-full rounded-xl border-2 border-[#384197] bg-[#0c134f] p-3 outline-0 focus:border-[#FFCC00]"
                />
                <span className="block text-sm text-red-400">
                  {errors[name]?.message}
                </span>
              </label>
            ))}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`${btn} disabled:opacity-50 md:col-span-2`}
            >
              {isSubmitting ? "در حال ارسال..." : "ارسال پیش ثبت نام"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
