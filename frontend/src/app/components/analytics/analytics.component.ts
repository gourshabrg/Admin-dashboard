import { Component, OnInit, OnDestroy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Router } from "@angular/router";
import { Chart, registerables } from "chart.js";
import { forkJoin } from "rxjs";
import { AuthService } from "../../services/auth.service";
import { AnalyticsService } from "../../services/analytics.service";
import { DashboardStats, RevenueBreakdown } from "../../models/analytics.model";

Chart.register(...registerables);

@Component({
  selector: "app-analytics",
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: "./analytics.component.html",
  styleUrls: ["./analytics.component.css"],
})
export class AnalyticsComponent implements OnInit, OnDestroy {
  dashboardStats: DashboardStats | null = null;
  salesData: any[] = [];
  userData: any[] = [];
  revenueData: RevenueBreakdown | null = null;
  monthlyData: any[] = [];

  loading: boolean = true;
  error: string = "";
  period: number = 30;
  months: number = 12;

  salesChart: Chart | null = null;
  usersChart: Chart | null = null;
  conversionChart: Chart | null = null;
  breakdownChart: Chart | null = null;
  monthlyChart: Chart | null = null;

  constructor(
    public authService: AuthService,
    private analyticsService: AnalyticsService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadAnalyticsData();
  }

  onPeriodChange(value: string): void {
    this.period = Number(value);
    this.loadAnalyticsData();
  }

  onMonthsChange(value: string): void {
    this.months = Number(value);
    this.loadAnalyticsData();
  }

  loadAnalyticsData(): void {
    this.loading = true;
    this.error = "";
    this.destroyCharts();

    forkJoin({
      dashboard: this.analyticsService.getDashboardStats(),
      sales: this.analyticsService.getSalesData(this.period),
      users: this.analyticsService.getUserData(this.period),
      revenue: this.analyticsService.getRevenueData(this.period),
      monthly: this.analyticsService.getMonthlyData(this.months),
    }).subscribe({
      next: (response) => {
        this.dashboardStats = response.dashboard?.data || null;
        this.salesData = response.sales?.data || [];
        this.userData = response.users?.data || [];
        this.revenueData = response.revenue?.data || null;
        this.monthlyData = response.monthly?.data || [];
        this.loading = false;
        setTimeout(() => this.initializeCharts(), 100);
      },
      error: (err) => {
        this.error = "Failed to load analytics data";
        console.error(err);
        this.loading = false;
      },
    });
  }

  initializeCharts(): void {
    const textPrimary = this.getCssVar("--text-primary");
    const textSecondary = this.getCssVar("--text-secondary");
    const gridColor = "rgba(31, 41, 51, 0.12)";
    const primary = this.getCssVar("--primary");
    const secondary = this.getCssVar("--secondary");
    const accent = this.getCssVar("--accent");
    const success = this.getCssVar("--success");

    const fontFamily = getComputedStyle(document.body).fontFamily;

    if (this.salesData.length) {
      const salesLabels = this.salesData.map((d) =>
        new Date(d.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      );

      const salesCtx = document.getElementById(
        "analyticsSalesChart",
      ) as HTMLCanvasElement;
      if (salesCtx) {
        this.salesChart = new Chart(salesCtx, {
          type: "line",
          data: {
            labels: salesLabels,
            datasets: [
              {
                label: "Sales",
                data: this.salesData.map((d) => d.totalSales),
                borderColor: primary,
                backgroundColor: "rgba(31, 122, 140, 0.12)",
                tension: 0.4,
                fill: true,
                pointRadius: 3,
              },
              {
                label: "Revenue",
                data: this.salesData.map((d) => Math.round(d.revenue)),
                borderColor: secondary,
                backgroundColor: "rgba(245, 159, 0, 0.15)",
                tension: 0.4,
                fill: true,
                pointRadius: 3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "top",
                labels: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 12 },
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(31, 41, 51, 0.9)",
                titleColor: "#ffffff",
                bodyColor: "#f5efe6",
                borderColor: "rgba(31, 122, 140, 0.2)",
                borderWidth: 1,
                padding: 12,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
              x: {
                grid: { display: false },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
            },
          },
        });
      }
    }

    if (this.userData.length) {
      const userLabels = this.userData.map((d) =>
        new Date(d.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      );
      const usersCtx = document.getElementById(
        "analyticsUsersChart",
      ) as HTMLCanvasElement;
      if (usersCtx) {
        this.usersChart = new Chart(usersCtx, {
          type: "bar",
          data: {
            labels: userLabels,
            datasets: [
              {
                label: "Active Users",
                data: this.userData.map((d) => d.activeUsers),
                backgroundColor: "rgba(31, 122, 140, 0.7)",
                borderColor: primary,
                borderWidth: 1,
                borderRadius: 6,
              },
              {
                label: "New Signups",
                data: this.userData.map((d) => d.newSignups),
                backgroundColor: "rgba(239, 111, 108, 0.6)",
                borderColor: accent,
                borderWidth: 1,
                borderRadius: 6,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "top",
                labels: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 12 },
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(31, 41, 51, 0.9)",
                titleColor: "#ffffff",
                bodyColor: "#f5efe6",
                borderColor: "rgba(31, 122, 140, 0.2)",
                borderWidth: 1,
                padding: 12,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
              x: {
                grid: { display: false },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
            },
          },
        });
      }
    }

    if (this.revenueData?.timeline?.length) {
      const conversionLabels = this.revenueData.timeline.map((d: any) =>
        new Date(d.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      );
      const conversionCtx = document.getElementById(
        "analyticsConversionChart",
      ) as HTMLCanvasElement;
      if (conversionCtx) {
        this.conversionChart = new Chart(conversionCtx, {
          type: "line",
          data: {
            labels: conversionLabels,
            datasets: [
              {
                label: "Conversion Rate",
                data: this.revenueData.timeline.map((d: any) =>
                  Number(d.conversionRate),
                ),
                borderColor: success,
                backgroundColor: "rgba(42, 157, 143, 0.15)",
                tension: 0.4,
                fill: true,
                pointRadius: 3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "top",
                labels: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 12 },
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(31, 41, 51, 0.9)",
                titleColor: "#ffffff",
                bodyColor: "#f5efe6",
                borderColor: "rgba(31, 122, 140, 0.2)",
                borderWidth: 1,
                padding: 12,
                callbacks: {
                  label: (context: any) =>
                    `Conversion: ${context.parsed.y}%`,
                },
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                  callback: (value: any) => `${value}%`,
                },
              },
              x: {
                grid: { display: false },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
            },
          },
        });
      }
    }

    if (this.revenueData?.breakdown) {
      const breakdownCtx = document.getElementById(
        "analyticsBreakdownChart",
      ) as HTMLCanvasElement;
      if (breakdownCtx) {
        this.breakdownChart = new Chart(breakdownCtx, {
          type: "doughnut",
          data: {
            labels: ["Products", "Services", "Subscriptions"],
            datasets: [
              {
                data: [
                  Number(this.revenueData.breakdown.products),
                  Number(this.revenueData.breakdown.services),
                  Number(this.revenueData.breakdown.subscriptions),
                ],
                backgroundColor: [primary, secondary, accent],
                borderWidth: 0,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 12 },
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(31, 41, 51, 0.9)",
                titleColor: "#ffffff",
                bodyColor: "#f5efe6",
                borderColor: "rgba(31, 122, 140, 0.2)",
                borderWidth: 1,
                padding: 12,
              },
            },
            cutout: "70%",
          },
        });
      }
    }

    if (this.monthlyData.length) {
      const monthlyLabels = this.monthlyData.map((m) => {
        const date = new Date(m._id.year, m._id.month - 1, 1);
        return date.toLocaleDateString("en-US", {
          month: "short",
          year: "2-digit",
        });
      });
      const monthlyCtx = document.getElementById(
        "analyticsMonthlyChart",
      ) as HTMLCanvasElement;
      if (monthlyCtx) {
        this.monthlyChart = new Chart(monthlyCtx, {
          type: "bar",
          data: {
            labels: monthlyLabels,
            datasets: [
              {
                label: "Monthly Revenue",
                data: this.monthlyData.map((m) =>
                  Math.round(m.totalRevenue),
                ),
                backgroundColor: "rgba(31, 122, 140, 0.65)",
                borderRadius: 8,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "top",
                labels: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 12 },
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: "rgba(31, 41, 51, 0.9)",
                titleColor: "#ffffff",
                bodyColor: "#f5efe6",
                borderColor: "rgba(31, 122, 140, 0.2)",
                borderWidth: 1,
                padding: 12,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                grid: { color: gridColor },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
              x: {
                grid: { display: false },
                ticks: {
                  color: textSecondary,
                  font: { family: fontFamily, size: 11 },
                },
              },
            },
          },
        });
      }
    }
  }

  getCssVar(name: string): string {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value || 0);
  }

  formatPercent(value: number): string {
    return `${Number(value || 0).toFixed(2)}%`;
  }

  formatNumber(value: number): string {
    return new Intl.NumberFormat("en-US").format(value || 0);
  }

  formatMonth(month: number, year: number): string {
    return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  }

  toNumber(value: string | number | null | undefined): number {
    if (value === null || value === undefined) return 0;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(["/login"]);
  }

  destroyCharts(): void {
    this.salesChart?.destroy();
    this.usersChart?.destroy();
    this.conversionChart?.destroy();
    this.breakdownChart?.destroy();
    this.monthlyChart?.destroy();
    this.salesChart = null;
    this.usersChart = null;
    this.conversionChart = null;
    this.breakdownChart = null;
    this.monthlyChart = null;
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }
}
