import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart } from 'chart.js/auto';
import { SensorService } from '../services/sensor';
import { SensorState } from '../models/sensor-state';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit, OnDestroy {
  sensors: SensorState[] = [];
  // Store multiple charts by their sensor ID
  charts: { [sensorId: string]: Chart } = {};
  pollingInterval: any;
  
  selectedUnit: string = 'C';
  selectedChartType: string = 'line';

  constructor(private sensorService: SensorService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.fetchData();
    this.pollingInterval = setInterval(() => this.fetchData(), 5000);
  }
  
  ngOnDestroy(): void {
    clearInterval(this.pollingInterval);
    // Clean up all charts on destroy
    Object.values(this.charts).forEach(chart => chart.destroy());
  }
  
  fetchData(){
    this.sensorService.getSensors().subscribe(data => {
      this.sensors = data;
      this.cdr.detectChanges(); // Render the cards and canvases first

      // Loop through each sensor and fetch its readings
      data.forEach(sensor => {
        this.sensorService.getReadings(sensor.sensor_id).subscribe({
          next: (readings) => {
            this.renderChart(sensor.sensor_id, readings);
          },
          error: (err) => console.error('Failed to load readings for', sensor.sensor_id, err)
        });
      });
    });
  }

  getDisplayTemp(tempC: number): number {
    return this.selectedUnit === 'F' ? (tempC * 9/5) + 32 : tempC;
  }

  onConfigChange() {
    // Destroy existing charts so they can be recreated with new types
    Object.values(this.charts).forEach(chart => chart.destroy());
    this.charts = {};
    // Re-fetch immediately (don't wait for the 5-second interval)
    this.fetchData();
  }

  renderChart(sensorId: string, readings: any[]) {
    const canvasElement = document.getElementById(`chart-${sensorId}`) as HTMLCanvasElement;
    if (!canvasElement) return;

    const reversed = [...readings].reverse();
    const labels = reversed.map(r => new Date(r.reading_time).toLocaleTimeString());
    const tempData = reversed.map(r => this.getDisplayTemp(r.temperature));
    const humData = reversed.map(r => r.humidity);

    if (this.charts[sensorId]) {
      // Update existing chart
      const chart = this.charts[sensorId];
      chart.data.labels = labels;
      chart.data.datasets[0].data = tempData;
      chart.data.datasets[1].data = humData;
      chart.data.datasets[0].label = `Temp (°${this.selectedUnit})`;
      chart.update();
    } else {
      // Create new chart
      this.charts[sensorId] = new Chart(canvasElement, {
        type: this.selectedChartType as any,
        data: {
          labels: labels,
          datasets: [
            {
              label: `Temp (°${this.selectedUnit})`,
              data: tempData,
              borderColor: '#3b82f6',
              backgroundColor: '#3b82f6',
              tension: 0.3,
              yAxisID: 'y'
            },
            {
              label: 'Humidity (%)',
              data: humData,
              borderColor: '#10b981',
              backgroundColor: '#10b981',
              tension: 0.3,
              yAxisID: 'y1'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { font: { family: 'Inter, sans-serif' } } }
          },
          scales: {
            x: { ticks: { font: { family: 'Inter, sans-serif' } } },
            y: { 
              position: 'left',
              title: { display: true, text: `Temp (°${this.selectedUnit})` },
              ticks: { font: { family: 'Inter, sans-serif' } } 
            },
            y1: {
              position: 'right',
              title: { display: true, text: 'Humidity (%)' },
              grid: { drawOnChartArea: false },
              ticks: { font: { family: 'Inter, sans-serif' } }
            }
          }
        }
      });
    }
  }
}