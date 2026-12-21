import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openChat } from "../features/chat/chatSlice";
import { deleteUser, getUsers, updateUser } from "../features/users/usersSlice";
import { CARD_INPUT_MAX_LENGTH, formatCardInput, formatCardNumber } from "../utils/cardNumber";

const Icon = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

const EditIcon = () => (
  <Icon>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Icon>
);

const SaveIcon = () => (
  <Icon>
    <polyline points="20 6 9 17 4 12" />
  </Icon>
);

const CancelIcon = () => (
  <Icon>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

const TrashIcon = () => (
  <Icon>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Icon>
);

function toDraft(user) {
  return {
    name: user.name ?? "",
    email: user.email ?? "",
    age: user.age ?? "",
    date_of_joining: user.date_of_joining ?? "",
    credit_card_number: user.credit_card_number ?? "",
  };
}

function UserList() {
  const dispatch = useDispatch();
  const { items, status, error } = useSelector((state) => state.users);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});

  useEffect(() => {
    dispatch(getUsers());
  }, [dispatch]);

  const startEdit = (user) => {
    setEditingId(user.id);
    setDraft(toDraft(user));
  };

  const saveEdit = () => {
    const payload = {
      name: draft.name.trim(),
      email: draft.email.trim(),
      age: draft.age === "" ? null : Number(draft.age),
      date_of_joining: draft.date_of_joining || null,
      credit_card_number: draft.credit_card_number.trim() || null,
    };
    dispatch(updateUser({ id: editingId, payload }));
    setEditingId(null);
  };

  if (status === "loading") return <p>Loading employees...</p>;
  if (status === "failed") return <p className="error">Error: {error}</p>;

  const onDraftChange = (e) => {
    const { name, value } = e.target;
    const next = name === "credit_card_number" ? formatCardInput(value) : value;
    setDraft((prev) => ({ ...prev, [name]: next }));
  };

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
            <th>Joined</th>
            <th>Credit card</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((user) =>
            editingId === user.id ? (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td><input name="name" value={draft.name} onChange={onDraftChange} maxLength={100} /></td>
                <td><input name="email" type="email" value={draft.email} onChange={onDraftChange} maxLength={100} /></td>
                <td><input name="age" type="number" min={0} max={150} value={draft.age} onChange={onDraftChange} /></td>
                <td><input name="date_of_joining" type="date" value={draft.date_of_joining} onChange={onDraftChange} /></td>
                <td><input name="credit_card_number" inputMode="numeric" value={draft.credit_card_number} onChange={onDraftChange} maxLength={CARD_INPUT_MAX_LENGTH} /></td>
                <td>
                  <button type="button" className="icon-button" title="Save" aria-label="Save" onClick={saveEdit}>
                    <SaveIcon />
                  </button>
                  <button type="button" className="icon-button" title="Cancel" aria-label="Cancel" onClick={() => setEditingId(null)}>
                    <CancelIcon />
                  </button>
                </td>
              </tr>
            ) : (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>
                  <span
                    className={`status-dot ${user.is_active ? "active" : "inactive"}`}
                    title={user.is_active ? "Active" : "Inactive"}
                    aria-label={user.is_active ? "Active" : "Inactive"}
                    role="img"
                  />
                  <button type="button" className="link" onClick={() => dispatch(openChat(user))}>
                    {user.name}
                  </button>
                </td>
                <td>{user.email}</td>
                <td>{user.age ?? "-"}</td>
                <td>{user.date_of_joining ?? "-"}</td>
                <td>{formatCardNumber(user.credit_card_number)}</td>
                <td>
                  <button type="button" className="icon-button" title={`Edit ${user.name}`} aria-label={`Edit ${user.name}`} onClick={() => startEdit(user)}>
                    <EditIcon />
                  </button>
                  <button
                    type="button"
                    className="icon-button danger"
                    title={`Delete ${user.name}`}
                    aria-label={`Delete ${user.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${user.name}?`)) dispatch(deleteUser(user.id));
                    }}
                  >
                    <TrashIcon />
                  </button>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </>
  );
}

export default UserList;
