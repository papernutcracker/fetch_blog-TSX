import { useState } from "react";
import { useForm } from "react-hook-form";
import { apiRequest } from "../api/apiClient";

export default function PostForm({ onPostCreated }) {
  const [createdPostId, setCreatedPostId] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { title: "", body: "" },
  });

  const onSubmit = async (formData) => {
    setSubmitError(null);
    setCreatedPostId(null);

    try {
      const newPost = await apiRequest("/posts", {
        method: "POST",
        body: JSON.stringify({
          title: formData.title.trim(),
          body: formData.body.trim(),
          userId: 1,
        }),
      });

      reset();
      setCreatedPostId(newPost.id);
      onPostCreated(newPost);
    } catch (error) {
      setSubmitError(error.message || "Не вдалося створити пост.");
    }
  };

  return (
    <section className="card stack" aria-labelledby="create-post-heading">
      <h2 id="create-post-heading" className="section-title">
        Нова публікація
      </h2>

      <form className="post-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-field">
          <label htmlFor="post-title">
            Заголовок <span aria-hidden="true">*</span>
          </label>
          <input
            id="post-title"
            type="text"
            placeholder="Про що ця публікація?"
            aria-invalid={errors.title ? "true" : "false"}
            {...register("title", {
              required: "Введіть заголовок поста",
              minLength: {
                value: 3,
                message: "Мінімум 3 символи",
              },
            })}
          />
          {errors.title && (
            <p className="field-error">{errors.title.message}</p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="post-body">
            Текст поста <span aria-hidden="true">*</span>
          </label>
          <textarea
            id="post-body"
            rows="4"
            placeholder="Напишіть основний текст..."
            aria-invalid={errors.body ? "true" : "false"}
            {...register("body", {
              required: "Введіть текст поста",
              minLength: {
                value: 10,
                message: "Мінімум 10 символів",
              },
            })}
          />
          {errors.body && (
            <p className="field-error">{errors.body.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="btn-primary btn-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Публікуємо..." : "Опублікувати"}
        </button>
      </form>

      {createdPostId && (
        <div className="alert alert--success" role="status" aria-live="polite">
          Успішно створено пост з ID: {createdPostId}
        </div>
      )}

      {submitError && (
        <div className="alert alert--error" role="alert">
          {submitError}
        </div>
      )}
    </section>
  );
}