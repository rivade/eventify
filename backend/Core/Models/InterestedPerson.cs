namespace Core.Models;

public class InterestedPerson : IAttendee
{
    public int PersonID { get; set; }
    public int EventID { get; set; }
}