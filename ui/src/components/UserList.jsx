import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openChat } from "../features/chat/chatSlice";
import { getUsers } from "../features/users/usersSlice";

function UserList() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.users);

  useEffect(() => {
    dispatch(getUsers());
  }, [dispatch]);

  if (status === "loading") return <p>Loading users...</p>;
  if (status === "failed") return <p className="error">Error: {error}</p>;

  return (
    <>
      <p className="hint">Click on a name to start AI Chat.</p>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Age</th>
            <th>Active</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {items.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>
                <button
                  type="button"
                  className="link"
                  onClick={() => dispatch(openChat(user))}
                >
                  {user.first_name} {user.last_name}
                </button>
              </td>
              <td>{user.email}</td>
              <td>{user.age ?? "-"}</td>
              <td>{user.is_active ? "Yes" : "No"}</td>
              <td>{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default UserList;
