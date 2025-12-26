```mermaid
erDiagram

        UserRole {
            ADMIN ADMIN
MANAGER MANAGER
SUPERVISOR SUPERVISOR
STAFF STAFF
MUHASEBE MUHASEBE
        }
    


        LeaveType {
            ANNUAL ANNUAL
SICK SICK
PERSONAL PERSONAL
EMERGENCY EMERGENCY
        }
    


        LeaveStatus {
            PENDING PENDING
APPROVED APPROVED
REJECTED REJECTED
CANCELLED CANCELLED
        }
    


        SwapStatus {
            PENDING PENDING
APPROVED APPROVED
REJECTED REJECTED
CANCELLED CANCELLED
        }
    


        NotificationType {
            LEAVE_APPROVED LEAVE_APPROVED
LEAVE_REJECTED LEAVE_REJECTED
SWAP_APPROVED SWAP_APPROVED
SWAP_REJECTED SWAP_REJECTED
SHIFT_ASSIGNED SHIFT_ASSIGNED
SHIFT_CANCELLED SHIFT_CANCELLED
SYSTEM SYSTEM
        }
    
  "User" {
    String id "🗝️"
    String email 
    String password 
    String name 
    UserRole role 
    String avatarUrl "❓"
    Boolean isExtra 
    Int annualLeaveDays 
    String location "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Department" {
    String id "🗝️"
    String name 
    String color 
    String description "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Skill" {
    String id "🗝️"
    String name 
    String category "❓"
    DateTime createdAt 
    }
  

  "UserSkill" {
    String id "🗝️"
    Int level 
    }
  

  "Shift" {
    String id "🗝️"
    DateTime date 
    String startTime 
    String endTime 
    Int maxStaff 
    String notes "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "ShiftAssignment" {
    String id "🗝️"
    String status 
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "LeaveRequest" {
    String id "🗝️"
    LeaveType type 
    DateTime startDate 
    DateTime endDate 
    String reason "❓"
    LeaveStatus status 
    String approvedBy "❓"
    DateTime approvedAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "SwapRequest" {
    String id "🗝️"
    String reason "❓"
    SwapStatus status 
    String approvedBy "❓"
    DateTime approvedAt "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "Notification" {
    String id "🗝️"
    NotificationType type 
    String title 
    String message 
    Boolean read 
    DateTime createdAt 
    }
  

  "Settings" {
    String id "🗝️"
    String key 
    String value 
    String userId "❓"
    DateTime createdAt 
    DateTime updatedAt 
    }
  

  "PerformanceSnapshot" {
    String id "🗝️"
    DateTime date 
    Float attendancePercent 
    Float punctualityPercent 
    Float hoursWorked 
    DateTime createdAt 
    }
  
    "User" o|--|| "UserRole" : "enum:role"
    "User" o|--|o "Department" : "department"
    "User" o{--}o "UserSkill" : "skills"
    "User" o{--}o "ShiftAssignment" : "shiftAssignments"
    "User" o{--}o "LeaveRequest" : "leaveRequests"
    "User" o{--}o "SwapRequest" : "swapRequestsSent"
    "User" o{--}o "SwapRequest" : "swapRequestsReceived"
    "User" o{--}o "Notification" : "notifications"
    "User" o{--}o "PerformanceSnapshot" : "performanceSnapshots"
    "Department" o{--}o "User" : "users"
    "Department" o{--}o "Shift" : "shifts"
    "Skill" o{--}o "UserSkill" : "userSkills"
    "UserSkill" o|--|| "User" : "user"
    "UserSkill" o|--|| "Skill" : "skill"
    "Shift" o|--|| "Department" : "department"
    "Shift" o{--}o "ShiftAssignment" : "assignments"
    "Shift" o{--}o "SwapRequest" : "swapRequestsOffered"
    "Shift" o{--}o "SwapRequest" : "swapRequestsTarget"
    "ShiftAssignment" o|--|| "Shift" : "shift"
    "ShiftAssignment" o|--|| "User" : "user"
    "LeaveRequest" o|--|| "LeaveType" : "enum:type"
    "LeaveRequest" o|--|| "LeaveStatus" : "enum:status"
    "LeaveRequest" o|--|| "User" : "user"
    "SwapRequest" o|--|| "SwapStatus" : "enum:status"
    "SwapRequest" o|--|| "User" : "requester"
    "SwapRequest" o|--|| "User" : "targetUser"
    "SwapRequest" o|--|| "Shift" : "targetShift"
    "SwapRequest" o|--|| "Shift" : "offeredShift"
    "Notification" o|--|| "NotificationType" : "enum:type"
    "Notification" o|--|| "User" : "user"
    "PerformanceSnapshot" o|--|| "User" : "user"
```
