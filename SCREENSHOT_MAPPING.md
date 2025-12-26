# Screenshot-to-Route & Feature Map
## Restaurant Workforce Management (RWM) Application

### ADMIN PANEL SCREENS

#### 1. Dashboard Overview (`/admin/dashboard`)
- **Route**: `/admin/dashboard`
- **Components**:
  - KPI Cards: Toplam Çalışan, Aktif Vardiyalar, Bekleyen İzinler, Vardiya Takası
  - Charts: Çalışan Dağılımı (pie), Vardiya Trendi (line), Departman Yükü (bar)
  - Real-time alerts widget
  - Quick actions: Yeni Vardiya, İzin Onayı, Transfer Önerisi
- **Data**: Summary stats, chart series, recent activities

#### 2. Çalışanlar - Employee Management (`/admin/employees`)
- **Route**: `/admin/employees`
- **Components**:
  - Employee list table with filters (department, role, status)
  - Search bar
  - Add/Edit employee modal
  - Employee cards with: name, role, department, skills, performance metrics
  - Bulk actions: assign shift, update department
- **Actions**: Create, Read, Update, Delete employees

#### 3. Vardiya Yönetimi - Shift Management (`/admin/shifts`)
- **Route**: `/admin/shifts`
- **Components**:
  - Calendar view / Timeline view toggle
  - Shift cards: date, time, department, assigned staff count
  - Create/Edit shift modal
  - Drag-and-drop assignment (if shown in screenshot)
  - Shift conflict warnings
- **Actions**: Create shift, assign staff, edit, delete, duplicate

#### 4. İzin Yönetimi - Leave Management (`/admin/leave`)
- **Route**: `/admin/leave`
- **Components**:
  - Leave request list with filters (status: pending/approved/rejected)
  - Request cards: employee, type, dates, reason, status chip
  - Approve/Reject buttons
  - Leave balance display per employee
  - Calendar view showing leave periods
- **Actions**: Approve, Reject, View details, Filter by status/date/employee

#### 5. İş Yükü Dengesi - Labor Allocation (`/admin/labor-allocation`)
- **Route**: `/admin/labor-allocation`
- **Components**:
  - Department occupancy cards (color-coded)
  - Heatmap: day/hour vs department
  - Transfer suggestions widget
  - Over/under-staffed alerts
  - Allocation chart (bar/line)
- **Actions**: View suggestions, Apply transfer, Manual adjustment

#### 6. Anlık Takip - Real-Time Monitoring (`/admin/realtime`)
- **Route**: `/admin/realtime`
- **Components**:
  - Live dashboard with auto-refresh (10s polling)
  - Current shift status cards
  - Department status indicators
  - Active alerts feed
  - Real-time chart updates
  - Staff location/status (if shown)
- **Data**: Polling endpoint `/admin/realtime-summary`, `/admin/realtime-chart`

#### 7. Performans - Performance (`/admin/performance`)
- **Route**: `/admin/performance`
- **Components**:
  - Performance metrics table
  - Individual performance cards: attendance %, punctuality %, hours worked
  - Performance trends (line chart)
  - Department comparison (bar chart)
  - Filter by date range, department, employee
- **Data**: PerformanceSnapshot model, aggregated KPIs

#### 8. Ayarlar - Settings (`/admin/settings`)
- **Route**: `/admin/settings`
- **Components**:
  - Tabs: Roles & Permissions, Theme, Data Management, Departments, Notifications
  - Role management table
  - Theme toggle (light/dark)
  - Department CRUD with color picker
  - Notification toggles (email, push, in-app)
  - Data export/import
  - System settings

---

### STAFF PANEL SCREENS

#### 9. Vardiyalarım - My Shifts (`/staff/shifts`)
- **Route**: `/staff/shifts`
- **Components**:
  - Calendar view of assigned shifts
  - Upcoming shifts list
  - Shift details card: date, time, department, location
  - Shift history
- **Actions**: View details, Request swap (if allowed)

#### 10. İzin Talebi - Request Leave (`/staff/leave-request`)
- **Route**: `/staff/leave-request`
- **Components**:
  - Leave request form: type dropdown, start date, end date, reason textarea
  - Leave balance display
  - Request history table
  - Status chips (pending/approved/rejected)
- **Actions**: Submit leave request, View history, Cancel pending

#### 11. Vardiya Takası - Shift Trading (`/staff/shift-trading`)
- **Route**: `/staff/shift-trading`
- **Components**:
  - My shifts list (available for trade)
  - Available shifts from others
  - Trade request form: select my shift, select target shift, reason
  - Trade requests table (sent/received)
  - Status tracking
- **Actions**: Create swap request, Approve/reject received requests, View status

#### 12. Bildirimler - Notifications (`/staff/notifications`)
- **Route**: `/staff/notifications`
- **Components**:
  - Notification list (unread highlighted)
  - Notification types: leave approved/rejected, swap approved/rejected, shift assigned, system
  - Mark as read / Mark all as read
  - Filter by type, date
- **Actions**: Mark read, Delete, Filter

#### 13. Profilim - Profile (`/staff/profile`)
- **Route**: `/staff/profile`
- **Components**:
  - Personal info card
  - Performance cards: Attendance %, Punctuality %, Hours this month
  - Skills chips display
  - Edit profile form
  - Change password
- **Actions**: Update profile, Change password, View performance history

---

### AUTHENTICATION SCREENS

#### 14. Login (`/login`)
- **Route**: `/login`
- **Components**:
  - Email/username input
  - Password input
  - Role-based redirect (admin → /admin/dashboard, staff → /staff/shifts)
- **Actions**: Login, Forgot password (if shown)

---

### BONUS / FUTURE MODULES (Optional Routes)

#### 15. Mesai - Overtime (`/admin/overtime` or `/admin/labs/overtime`)
- **Route**: Behind feature flag or `/admin/labs/overtime`
- **Components**: Overtime tracking, approval, cost calculation

#### 16. Kritik Zamanlar - Critical Times (`/admin/critical-times` or `/admin/labs/critical-times`)
- **Route**: Behind feature flag or `/admin/labs/critical-times`
- **Components**: Peak hours analysis, rush prediction

#### 17. Müşteri Sadakati - Customer Loyalty (`/admin/customer-loyalty` or `/admin/labs/customer-loyalty`)
- **Route**: Behind feature flag or `/admin/labs/customer-loyalty`
- **Components**: Service speed metrics vs ratings

---

## API ENDPOINTS MAPPING

### Auth
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List users (admin)
- `POST /api/users` - Create user (admin)
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Departments
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Shifts
- `GET /api/shifts` - List shifts (with filters)
- `POST /api/shifts` - Create shift
- `GET /api/shifts/:id` - Get shift
- `PUT /api/shifts/:id` - Update shift
- `DELETE /api/shifts/:id` - Delete shift
- `POST /api/shifts/:id/assign` - Assign staff to shift

### Leave Requests
- `GET /api/leave-requests` - List leave requests
- `POST /api/leave-requests` - Create leave request
- `PUT /api/leave-requests/:id/approve` - Approve
- `PUT /api/leave-requests/:id/reject` - Reject

### Swap Requests
- `GET /api/swap-requests` - List swap requests
- `POST /api/swap-requests` - Create swap request
- `PUT /api/swap-requests/:id/approve` - Approve
- `PUT /api/swap-requests/:id/reject` - Reject

### Notifications
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

### Real-time
- `GET /api/admin/realtime-summary` - Summary stats
- `GET /api/admin/realtime-chart` - Chart data
- `GET /api/admin/department-status` - Department status
- `GET /api/admin/transfer-suggestions` - Transfer suggestions

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings

### Performance
- `GET /api/performance` - Get performance data
- `GET /api/performance/:userId` - Get user performance

---

## DATA MODEL SUMMARY

### Core Models
1. **User**: id, email, password, name, role, departmentId, createdAt, updatedAt
2. **Department**: id, name, color, createdAt, updatedAt
3. **Skill**: id, name, category
4. **UserSkill**: userId, skillId, level
5. **Shift**: id, date, startTime, endTime, departmentId, maxStaff, createdAt, updatedAt
6. **ShiftAssignment**: id, shiftId, userId, status, createdAt
7. **LeaveRequest**: id, userId, type, startDate, endDate, reason, status, approvedBy, createdAt, updatedAt
8. **SwapRequest**: id, requesterId, targetShiftId, offeredShiftId, reason, status, approvedBy, createdAt, updatedAt
9. **Notification**: id, userId, type, title, message, read, createdAt
10. **Settings**: id, key, value, userId (nullable for global)
11. **PerformanceSnapshot**: id, userId, date, attendancePercent, punctualityPercent, hoursWorked, createdAt

---

## IMPLEMENTATION PRIORITY

1. ✅ Authentication & Routing
2. ✅ Database Schema & Seed Data
3. ✅ Admin Dashboard
4. ✅ Employee Management
5. ✅ Shift Management
6. ✅ Leave Management (with approval flow)
7. ✅ Staff Panel (My Shifts, Leave Request, Shift Trading)
8. ✅ Notifications System
9. ✅ Real-time Monitoring
10. ✅ Performance Module
11. ✅ Settings Module
12. ✅ End-to-end testing of flows
