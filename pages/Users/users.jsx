import React, { useState, useEffect } from "react";
import endpoints, { BASE_URL } from "../../endpoints/endpoints";
import { useNavigate } from "react-router-dom";
import "../../src/App.css";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalusers] = useState(0);
  const [banLoadingUUID, setBanLoadingUUID] = useState(null);

  const navigate = useNavigate();

  const isBanned = (banUntil) => {
    if (!banUntil) return false;
    return new Date(banUntil).getTime() > Date.now();
  };

  const fetchUsers = () => {
    fetch(endpoints.users, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        setUsers(data.users || []);
        setTotalusers(data.total_users || 0);
      })
      .catch(() => setUsers([]));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleban_unban = async (e, user_uuid) => {
    e.preventDefault();
    if (!window.confirm("Are you sure?")) return;

    setBanLoadingUUID(user_uuid);

    try {
      const res = await fetch(endpoints.ban_account, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_uuid }),
      });

      const data = await res.json();

      setUsers((prev) =>
        prev.map((u) =>
          u.user_uuid === user_uuid ? { ...u, Ban_until: data.Ban_until } : u
        )
      );
    } catch (err) {
      console.error(err);
    } finally {
      setBanLoadingUUID(null);
      fetchUsers();
    }
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div className="content-header">
        <h1>Users</h1>
        <span>Total Users: {totalUsers}</span>
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Major</th>
              <th>Year</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.user_uuid}>
                <td className="user-cell">
                  <img
                    src={`${BASE_URL}/${encodeURI(user.Profile_photo)}`}
                    alt={user.Username}
                  />
                  <span>{user.Username}</span>
                </td>

                <td>{user.Phone}</td>
                <td>{user.Email}</td>
                <td>{user.Major}</td>
                <td>{user.Year}</td>

                <td className="action-cell">
                  <button
                    className="view-btn"
                    onClick={() => navigate(`/profile/${user.user_uuid}`)}
                  >
                    View
                  </button>

                  <button
                    className="ban-btn"
                    disabled={
                      banLoadingUUID === user.user_uuid ||
                      isBanned(user.Ban_until)
                    }
                    onClick={(e) => handleban_unban(e, user.user_uuid)}
                  >
                    {banLoadingUUID === user.user_uuid
                      ? "..."
                      : isBanned(user.Ban_until)
                      ? "Banned"
                      : "Ban"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;
