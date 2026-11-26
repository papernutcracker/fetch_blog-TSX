import { useEffect, useState } from "react";
import { apiRequest } from "./api/apiClient";
import PostForm from "./components/PostForm";
import PostList from "./components/PostList";
import PostDetails from "./components/PostDetails";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [postsError, setPostsError] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [deletingPostId, setDeletingPostId] = useState(null);

  const loadPosts = async () => {
    setIsLoadingPosts(true);
    setPostsError(null);

    try {
      const data = await apiRequest("/posts?_limit=10");
      setPosts(data);
    } catch (error) {
      setPostsError(error.message || "Не вдалося завантажити пости.");
    } finally {
      setIsLoadingPosts(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => {
      const maxId = prev.reduce((max, item) => Math.max(max, item.id), 100);
      const uniqueId = prev.some((item) => item.id === newPost.id)
        ? maxId + 1
        : newPost.id;

      return [{ ...newPost, id: uniqueId }, ...prev];
    });
  };

  const handleDeletePost = async (postId) => {
    setDeletingPostId(postId);

    try {
      await apiRequest(`/posts/${postId}`, { method: "DELETE" });
      setPosts((prev) => prev.filter((post) => post.id !== postId));

      if (selectedPostId === postId) {
        setSelectedPostId(null);
      }
    } catch (error) {
      setPostsError(`Не вдалося видалити пост #${postId}: ${error.message}`);
    } finally {
      setDeletingPostId(null);
    }
  };

  return (
    <div className="page-shell">
      <header className="card page-header">
        <h1 className="page-title">Панель керування блогом</h1>
        <p className="page-subtitle">
          Керуйте стрічкою публікацій: додавайте нові записи, читайте повний
          текст і видаляйте зайве.
        </p>
      </header>

      <main className="dashboard-grid">
        <div className="stack">
          <PostForm onPostCreated={handlePostCreated} />
          <PostList
            posts={posts}
            isLoading={isLoadingPosts}
            error={postsError}
            selectedPostId={selectedPostId}
            deletingPostId={deletingPostId}
            onLoadPosts={loadPosts}
            onSelectPost={setSelectedPostId}
            onDeletePost={handleDeletePost}
          />
        </div>

        <PostDetails selectedPostId={selectedPostId} />
      </main>
    </div>
  );
}