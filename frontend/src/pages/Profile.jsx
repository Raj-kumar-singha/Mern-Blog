import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import postService from "../services/post.service";
import { FaUser, FaEnvelope, FaShieldAlt, FaFileAlt, FaCalendarAlt } from 'react-icons/fa'

const Profile = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadUserPosts();
    }
  }, [user]);

  const loadUserPosts = async () => {
    try {
      const response = await postService.getPostsByAuthor(user._id);
      setPosts(response.data.data.posts);
    } catch (error) {
      console.error("Error loading posts:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="mb-8 pb-6 border-b">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <FaUser className="text-gray-600" />
            <h2 className="text-2xl font-semibold text-gray-900">{user.username}</h2>
          </div>
          <div className="flex items-center gap-3 mb-4 text-gray-700">
            <FaEnvelope className="text-gray-600" />
            <p>{user.email}</p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-600 text-white rounded-md text-sm font-medium">
            <FaShieldAlt />
            Role: {user.role}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaFileAlt />
            My Posts ({posts.length})
          </h2>
          {loading ? (
            <p className="text-gray-600">Loading posts...</p>
          ) : posts.length === 0 ? (
            <p className="text-gray-600">You haven't created any posts yet.</p>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div
                  key={post._id}
                  className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <FaCalendarAlt />
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
