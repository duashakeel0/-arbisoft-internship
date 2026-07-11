import "./Approvals.css";
import { usePendingUsers } from "../hooks/usePendingUsers";
import { useApproveUser } from "../hooks/useApproveUser";

function Approvals() {
  const pendingUsersQuery = usePendingUsers();
  const approveMutation = useApproveUser();

  return (
    <div>
      <h1>Pending Approvals</h1>
      <p>Review new registrations before they can log in to CampusHub.</p>

      {pendingUsersQuery.isLoading && <p>Loading...</p>}
      {pendingUsersQuery.isError && (
        <p className="error">Failed to load pending users.</p>
      )}
      {pendingUsersQuery.isFetching && !pendingUsersQuery.isLoading && (
        <p className="fetching-indicator">Refreshing...</p>
      )}

      {pendingUsersQuery.data && pendingUsersQuery.data.length === 0 && (
        <p>No pending registrations.</p>
      )}

      {pendingUsersQuery.data && pendingUsersQuery.data.length > 0 && (
        <table className="approvals-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Requested</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pendingUsersQuery.data.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>{new Date(user.date_joined).toLocaleDateString()}</td>
                <td>
                  <button
                    type="button"
                    disabled={approveMutation.isPending}
                    onClick={() => approveMutation.mutate(user.id)}
                  >
                    Approve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Approvals;
