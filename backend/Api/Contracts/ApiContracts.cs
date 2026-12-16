namespace Api.Contracts;

/// <summary>Values for creating an event. Date and time are local; a missing or null price means free.</summary>
public sealed record CreateEventRequest(
    string? Title, DateOnly? Date, TimeOnly? Time, string? Description, bool IsPrivate = false, decimal? Price = null);

/// <summary>Event fields to update. Null or omitted fields are left unchanged.</summary>
public sealed record UpdateEventRequest(
    string? Title = null, DateOnly? Date = null, TimeOnly? Time = null,
    string? Description = null, bool? IsPrivate = null, decimal? Price = null);

/// <summary>An event returned by the API.</summary>
public sealed record EventResponse(
    int Id, string Title, DateOnly Date, TimeOnly Time, string Description, bool IsPrivate, decimal Price);

/// <summary>Values for creating a person.</summary>
public sealed record CreatePersonRequest(string? Name, string? Email);

/// <summary>A person returned by the API.</summary>
public sealed record PersonResponse(int Id, string Name, string Email);

/// <summary>Values for creating an event's todo.</summary>
public sealed record CreateTodoRequest(string? Title, string? Description, bool IsDone);

/// <summary>Event details and initial todos. The organizer is the authenticated user.</summary>
public sealed record CreateEventWithOrganizerRequest(
    CreateEventRequest? Event, IReadOnlyList<CreateTodoRequest?>? Todos);

/// <summary>One earlier message in a chat. Role is "user" or "assistant".</summary>
public sealed record ChatTurn(string? Role, string? Content);

/// <summary>A chat message plus recent history.</summary>
public sealed record ChatRequest(string? Message, IReadOnlyList<ChatTurn?>? History = null);

/// <summary>The assistant's reply and the ids of events it recommended.</summary>
public sealed record ChatResponse(string Reply, IReadOnlyList<int> EventIds);

/// <summary>Todo fields to update. Null or omitted fields are left unchanged.</summary>
public sealed record UpdateTodoRequest(string? Title = null, string? Description = null, bool? IsDone = null);

/// <summary>A todo returned by the API.</summary>
public sealed record TodoResponse(int Id, int EventId, string Title, string Description, bool IsDone);

/// <summary>Values for linking an Auth0 user ID to an event as an organizer.</summary>
public sealed record CreateOrganizerRequest(string? UserId, int EventId);

/// <summary>An organizer's user ID and event ID.</summary>
public sealed record OrganizerResponse(string UserId, int EventId);
