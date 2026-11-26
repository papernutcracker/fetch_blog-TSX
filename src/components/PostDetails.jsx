import { useEffect, useState } from "react";
import { apiRequest } from "../api/apiClient";

export default function PostDetails({ selectedPostId }) {
  const [details, setDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!selectedPostId) {
      setDetails(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();

    const loadDetails = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const post = await apiRequest(`/posts/${selectedPostId}`, {
          signal: controller.signal,
        });
        const author = await apiRequest(`/users/${post.userId}`, {
          signal: controller.signal,
        });

        setDetails({ post, author });
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        console.error("Помилка отримання деталей поста:", err);
        setError(err.message || "Не вдалося завантажити деталі поста.");
        setDetails(null);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      controller.abort();
    };
  }, [selectedPostId]);

  return (
    <aside className="stack" aria-labelledby="post-details-heading">
      <section className="card stack">
        <h2 id="post-details-heading" className="section-title">
          Деталі публікації
        </h2>

        {isLoading && (
          <div className="loading-box">
            <span>Завантажуємо текст і дані автора...</span>
            <progress className="loading-bar" />
          </div>
        )}

        {error && !isLoading && (
          <div className="alert alert--error" role="alert">
            {error}
          </div>
        )}

        {!isLoading && !error && details && (
          <article className="details-card">
            <div className="details-card__header">
              <span className="badge badge--primary">Пост #{details.post.id}</span>
            </div>

            <h3 className="details-card__title">{details.post.title}</h3>
            <p className="details-card__body">{details.post.body}</p>

            <div className="author-box">
              <p className="author-box__label">Про автора</p>
              <p className="author-box__info">
                Автор: <strong>{details.author.name}</strong> (Email:{" "}
                <a href={`mailto:${details.author.email}`}>
                  {details.author.email}
                </a>
                )
              </p>
            </div>
          </article>
        )}

        {!selectedPostId && !isLoading && (
          <div className="empty-state">
            <p className="empty-state__title">Пост ще не обрано</p>
            <p>
              Натисніть <strong>«Деталі»</strong> біля будь-якого запису ліворуч,
              щоб прочитати його повністю та побачити контакти автора.
            </p>
          </div>
        )}
      </section>
    </aside>
  );
}