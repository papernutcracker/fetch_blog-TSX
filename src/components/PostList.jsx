export default function PostList({
  posts,
  isLoading,
  error,
  selectedPostId,
  deletingPostId,
  onLoadPosts,
  onSelectPost,
  onDeletePost,
}) {
  return (
    <section className="card stack" aria-labelledby="posts-list-heading">
      <div className="section-header">
        <h2 id="posts-list-heading" className="section-title">
          Список постів ({posts.length})
        </h2>
        <button
          type="button"
          className="btn-primary"
          onClick={onLoadPosts}
          disabled={isLoading}
        >
          Завантажити пости
        </button>
      </div>

      {isLoading && (
        <div className="loading-box">
          <span>Завантаження постів...</span>
          <progress className="loading-bar" />
        </div>
      )}

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <ul className="posts-list">
        {posts.map((post, index) => (
          <li
            key={`${post.id}-${index}`}
            className={`post-item ${
              selectedPostId === post.id ? "post-item--selected" : ""
            }`}
          >
            <div className="post-item__content">
              <span className="post-item__meta">
                Пост #{post.id} · Автор #{post.userId}
              </span>
              <h3 className="post-item__title">{post.title}</h3>
              <p className="post-item__excerpt">
                {post.body.length > 110
                  ? `${post.body.slice(0, 110)}...`
                  : post.body}
              </p>
            </div>

            <div className="post-item__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => onSelectPost(post.id)}
              >
                Деталі
              </button>
              <button
                type="button"
                className="btn-danger"
                disabled={deletingPostId === post.id}
                onClick={() => onDeletePost(post.id)}
              >
                {deletingPostId === post.id ? "Видалення..." : "Видалити"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}