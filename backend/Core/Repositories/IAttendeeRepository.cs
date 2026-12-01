using Core.Models;

namespace Core.Repositories;

public interface IAttendeeRepository
{
    Task<IReadOnlyList<Person>> GetMembersAsync(int eventId, CancellationToken cancellationToken);
    Task<IReadOnlyList<Person>> GetInterestedAsync(int eventId, CancellationToken cancellationToken);
    Task<bool> ContainsAsync(int eventId, int personId, bool member, CancellationToken cancellationToken);
    Task AddAsync(int eventId, int personId, bool member, CancellationToken cancellationToken);
    Task<bool> RemoveAsync(int eventId, int personId, bool member, CancellationToken cancellationToken);
}
