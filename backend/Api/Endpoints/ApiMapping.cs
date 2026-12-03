using Api.Contracts;
using Core.Models;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using System.Diagnostics.CodeAnalysis;

namespace Api.Endpoints;

internal static class ApiMapping
{
    public static EventResponse ToResponse(this Event item) =>
        new(item.Id, item.Title, item.Date, item.Time, item.Description, item.IsPrivate, item.Price);

    public static PersonResponse ToResponse(this Person item) =>
        new(item.Id, item.Name, item.Email);

    public static TodoResponse ToResponse(this Todo item) =>
        new(item.Id, item.EventID, item.Title, item.Description, item.IsDone);

    public static OrganizerResponse ToResponse(this Organizer item) =>
        new(item.UserId, item.EventId);

    public static bool IsValidUserId([NotNullWhen(true)] string? userId) =>
        !string.IsNullOrWhiteSpace(userId) && userId == userId.Trim();

    public static bool IsValidTodo([NotNullWhen(true)] string? title, [NotNullWhen(true)] string? description) =>
        !string.IsNullOrWhiteSpace(title) && !string.IsNullOrWhiteSpace(description);

    public static bool IsForeignKeyViolation(this DbUpdateException exception) =>
        exception.InnerException is SqliteException { SqliteExtendedErrorCode: 787 };

    public static bool IsUniqueViolation(this DbUpdateException exception) =>
        exception.InnerException is SqliteException { SqliteExtendedErrorCode: 1555 or 2067 };

    public static IResult Invalid(string message) =>
        TypedResults.Problem(statusCode: StatusCodes.Status400BadRequest, detail: message);
}
