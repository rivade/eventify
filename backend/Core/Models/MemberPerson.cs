namespace Core.Models;

public class MemberPerson : IAttendee
{
    public int PersonID { get; set; }
    public int EventID { get; set; }
}