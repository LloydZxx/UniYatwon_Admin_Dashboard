import React, { useState, useEffect } from 'react';
import endpoints, { BASE_URL } from '../../endpoints/endpoints';
import Reportposts from './reportposts';
import Comments from './comments';
import '../Posts/postCss.css';

/* ===================== AUTH HELPER ===================== */
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const Fetchposts = () => {
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('normal');
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [comments, setComments] = useState([]);
  const [expandedPost, setExpandedPost] = useState(null);
  const [savingPostId, setSavingPostId] = useState(null);
  const [savedPosts, setSavedPosts] = useState([]);

  /* ===================== FETCH POSTS ===================== */
useEffect(() => {
  fetch(`${endpoints.fetchposts}?type=${activeTab}`, {
    headers: {
      ...getAuthHeader()
    }
  })
    .then(res => res.json())
    .then(data => {
      console.log("FETCH POSTS RESPONSE:", data);
      // Set posts array safely
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
      } else {
        setPosts([]);
      }
    })
    .catch(err => {
      console.error(err);
      setPosts([]);
    });
}, [activeTab]);


  const mediaStyle = {
    minWidth: "330px",
    objectFit: "contain",
    scrollSnapAlign: "start"
  };

  const arrowStyle = (side) => ({
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    [side]: "5px",
    background: "rgba(0,0,0,0.5)",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "30px",
    height: "30px",
    fontSize: "25px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 2,
  });

  /* ===================== SAVE POST ===================== */
  const handleSavePost = async (postId) => {
    try {
      setSavingPostId(postId);

      const res = await fetch(endpoints.savedposts, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          ...getAuthHeader()
        },
        body: new URLSearchParams({ post_id: postId }),
      });

      const data = await res.json();

      if (data.success) {
        setSavedPosts(prev => [...prev, postId]);
      } else {
        alert(data.message || "Failed to save post");
      }

    } catch (err) {
      console.error(err);
      alert("Something went wrong while saving the post");
    } finally {
      setSavingPostId(null);
    }
  };

  return (
  <div className="main-content">
    {/* Page header */}
    <div className="content-header">
      <h1>Posts</h1>
    </div>

    {/* Tabs */}
    <div className="post-tabs">
      <button
        className={activeTab === "normal" ? "active" : ""}
        onClick={() => setActiveTab("normal")}
      >
        Posts
      </button>
      <button
        className={activeTab === "lost_found" ? "active" : ""}
        onClick={() => setActiveTab("lost_found")}
      >
        Lost & Found
      </button>
      <button
        className={activeTab === "announcement" ? "active" : ""}
        onClick={() => setActiveTab("announcement")}
      >
        Announcements
      </button>
    </div>

    {/* Posts Grid */}
    <div className="post-grid">
      {posts.map((post) => (
        <div className="post-card" key={post.id}>
          {/* Header */}
          <div className="post-card-header">
            <div className="user-info">
              <img
                src={`${BASE_URL}/${encodeURI(post.Profile_photo)}`}
                alt=""
              />
              <span>{post.Username}</span>
            </div>
            <span className="post-date">{post.Created_at}</span>
          </div>

          {/* Description */}
          <p className="post-desc">
            {expandedPost === post.id
              ? post.Description
              : post.Description.slice(0, 120)}

            {post.Description.length > 120 && (
              <span
                className="see-more"
                onClick={() =>
                  setExpandedPost(
                    expandedPost === post.id ? null : post.id
                  )
                }
              >
                {expandedPost === post.id ? " See less" : " See more"}
              </span>
            )}
          </p>

          {/* Media */}
          <div className="post-media">
            {post.media.length > 0 &&
              (post.media[0].Media_type === "image" ? (
                <img
                  src={`${BASE_URL}/${encodeURI(
                    post.media[0].Media_url
                  )}`}
                  alt=""
                />
              ) : (
                <video
                  src={`${BASE_URL}/${encodeURI(
                    post.media[0].Media_url
                  )}`}
                  controls
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);


};

export default Fetchposts;
