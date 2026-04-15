import { prisma } from "../../lib/prisma";
import { Role, TaskStatus } from "@prisma/client";
import { startOfWeek, subWeeks, endOfWeek, format, isAfter, isBefore } from "date-fns";

export class ReportService {
  /**
   * Retrieves team reporting stats.
   * Only accessible by Managers or Admins.
   */
  static async getTeamStats(userId: string, workspaceId: string) {
    // 1. Authorization
    const member = await prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!member) throw new Error("Bạn không phải thành viên của workspace này");
    if (member.role === Role.Member) {
      throw new Error("Chỉ Quản lý hoặc Quản trị viên mới được xem Báo cáo");
    }

    // 2. Fetch Tasks Completed Weekly (Last 4 weeks)
    const now = new Date();
    // 4 weeks ago starting from Monday
    const fourWeeksAgo = startOfWeek(subWeeks(now, 3), { weekStartsOn: 1 });

    const recentCompletedTasks = await prisma.task.findMany({
      where: {
        workspaceId,
        status: TaskStatus.Done,
        updatedAt: { gte: fourWeeksAgo },
        deletedAt: null,
      },
      select: { updatedAt: true },
    });

    // Initialize 4 weeks bins
    const weeks = Array.from({ length: 4 }).map((_, i) => {
      const start = startOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 1 });
      const end = endOfWeek(start, { weekStartsOn: 1 });
      return {
        key: `Tuần ${format(start, "dd/MM")}`,
        startDate: start,
        endDate: end,
        completedCount: 0,
      };
    });

    // Populate bins
    recentCompletedTasks.forEach((task) => {
      const taskDate = new Date(task.updatedAt);
      const weekBin = weeks.find(
        (w) => taskDate >= w.startDate && taskDate <= w.endDate
      );
      if (weekBin) weekBin.completedCount++;
    });

    const weeklyCompleted = weeks.map((w) => ({
      name: w.key,
      completed: w.completedCount,
    }));

    // 3. Member Stats
    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
    });

    const allWorkspaceTasks = await prisma.task.findMany({
      where: { workspaceId, deletedAt: null },
      select: {
        assigneeId: true,
        status: true,
        dueDate: true,
      },
    });

    const memberStats = members.map((m) => {
      const memberTasks = allWorkspaceTasks.filter((t) => t.assigneeId === m.userId);
      const assigned = memberTasks.length;
      const completed = memberTasks.filter((t) => t.status === TaskStatus.Done).length;
      const overdue = memberTasks.filter(
        (t) => t.status !== TaskStatus.Done && t.dueDate && new Date(t.dueDate) < now
      ).length;

      const completionRate = assigned > 0 ? Math.round((completed / assigned) * 100) : 0;

      return {
        userId: m.userId,
        name: m.user.name,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        assigned,
        completed,
        overdue,
        completionRate,
      };
    });

    // Sort by completion rate descending
    memberStats.sort((a, b) => b.completionRate - a.completionRate);

    return {
      weeklyCompleted,
      memberStats,
    };
  }
}
