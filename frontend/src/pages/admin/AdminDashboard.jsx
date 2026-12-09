import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchAllPosts,
  fetchAllProjects,
  fetchMessages,
  fetchAllExperiences,
  fetchAllEducation,
  fetchAllCertifications,
  fetchLikesSummary,
  fetchComments,
} from "../../api/admin";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    posts: 0,
    projects: 0,
    messages: 0,
    unreadMessages: 0,
    comments: 0,
    unreadComments: 0,
    experiences: 0,
    education: 0,
    certifications: 0,
    postLikes: 0,
    projectLikes: 0,
    totalLikes: 0,
  });
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [posts, projects, messages, experiences, education, certifications, likes, comments] =
          await Promise.all([
            fetchAllPosts().catch(() => []),
            fetchAllProjects().catch(() => []),
            fetchMessages().catch(() => []),
            fetchAllExperiences().catch(() => []),
            fetchAllEducation().catch(() => []),
            fetchAllCertifications().catch(() => []),
            fetchLikesSummary().catch(() => ({ totals: { posts: 0, projects: 0, all: 0 } })),
            fetchComments().catch(() => []),
          ]);

        setStats({
          posts: posts.length,
          projects: projects.length,
          messages: messages.length,
          unreadMessages: messages.filter((m) => !m.read).length,
          comments: comments.length,
          unreadComments: comments.filter((c) => !c.read).length,
          experiences: experiences.length,
          education: education.length,
          certifications: certifications.length,
          postLikes: likes?.totals?.posts || 0,
          projectLikes: likes?.totals?.projects || 0,
          totalLikes: likes?.totals?.all || 0,
        });

        setRecentMessages(messages.slice(0, 5));
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return <div className="admin-page__loading">Loading...</div>;
  }

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1>Dashboard</h1>
        <p>Welcome back! Here's an overview of your website.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--posts">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 19l7-7 3 3-7 7-3-3z" />
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.posts}</span>
            <span className="admin-stat__label">Blog Posts</span>
            <span className="admin-stat__sub">{stats.postLikes} likes</span>
          </div>
          <Link to="/admin/posts" className="admin-stat__link">Manage →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--projects">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.projects}</span>
            <span className="admin-stat__label">Projects</span>
            <span className="admin-stat__sub">{stats.projectLikes} likes</span>
          </div>
          <Link to="/admin/projects" className="admin-stat__link">Manage →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--experiences">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.experiences}</span>
            <span className="admin-stat__label">Experiences</span>
          </div>
          <Link to="/admin/experiences" className="admin-stat__link">Manage →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--experiences">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.education}</span>
            <span className="admin-stat__label">Education</span>
          </div>
          <Link to="/admin/education" className="admin-stat__link">Manage →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--experiences">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="6" />
              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.certifications}</span>
            <span className="admin-stat__label">Certifications</span>
          </div>
          <Link to="/admin/certifications" className="admin-stat__link">Manage →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--posts">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <line x1="10" y1="9" x2="8" y2="9" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">2</span>
            <span className="admin-stat__label">CV Versions</span>
          </div>
          <Link to="/admin/cv" className="admin-stat__link">Edit →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--messages">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">
              {stats.messages}
              {stats.unreadMessages > 0 && (
                <span className="admin-stat__badge">{stats.unreadMessages} new</span>
              )}
            </span>
            <span className="admin-stat__label">Messages</span>
          </div>
          <Link to="/admin/messages" className="admin-stat__link">View →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--messages">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">
              {stats.comments}
              {stats.unreadComments > 0 && (
                <span className="admin-stat__badge">{stats.unreadComments} new</span>
              )}
            </span>
            <span className="admin-stat__label">Comments</span>
          </div>
          <Link to="/admin/comments" className="admin-stat__link">View →</Link>
        </div>

        <div className="admin-stat">
          <div className="admin-stat__icon admin-stat__icon--likes">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <div className="admin-stat__info">
            <span className="admin-stat__value">{stats.totalLikes}</span>
            <span className="admin-stat__label">Total Likes</span>
            <span className="admin-stat__sub">
              {stats.postLikes} posts · {stats.projectLikes} projects
            </span>
          </div>
        </div>
      </div>

      {recentMessages.length > 0 && (
        <div className="admin-section">
          <div className="admin-section__header">
            <h2>Recent Messages</h2>
            <Link to="/admin/messages">View All</Link>
          </div>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentMessages.map((msg) => (
                  <tr key={msg.id} className={!msg.read ? "is-unread" : ""}>
                    <td>
                      <strong>{msg.name}</strong>
                      <br />
                      <small>{msg.email}</small>
                    </td>
                    <td>{msg.subject || "No Subject"}</td>
                    <td>{new Date(msg.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className={`admin-badge ${msg.read ? "admin-badge--read" : "admin-badge--unread"}`}>
                        {msg.read ? "Read" : "New"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
