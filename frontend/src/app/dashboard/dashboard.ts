import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { SensorService } from '../services/sensor';
import { SensorState } from '../models/sensor-state';


@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})

export class DashboardComponent implements OnInit, OnDestroy {
  sensors: SensorState[] = [];
  chart: any;
  pollingInterval: any;

  constructor(private sensorService: SensorService) {}
  ngOnInit(): void {
    this.fetchData();
    this.pollingInterval = setInterval(() => this.fetchData(), 5000);


  }
  
  ngOnDestroy(): void {
    clearInterval(this.pollingInterval);
  }
  
  fetchData(){
    this.sensorService.getSensors().subscribe(data => {
      this.sensors = data;
      console.log('Data received:', this.sensors);
      this.updateChart(data);
    });

    

  }


  updateChart(sensors: SensorState[]) {
  if (sensors.length === 0) return;
  const targetSensor = sensors[0].sensor_id;

  this.sensorService.getReadings(targetSensor).subscribe({
    next: (readings) => {
      console.log('Chart data received:', readings);
      const reversed = [...readings].reverse();
      if (this.chart) {
        this.chart.data.labels = reversed.map(r => r.reading_time);
        this.chart.data.datasets[0].data = reversed.map(r => r.temperature);
        this.chart.update();
      } else {
        this.chart = new Chart(document.getElementById('myChart') as HTMLCanvasElement, {
          type: 'line',
          data: {
            labels: reversed.map(r => r.reading_time),
            datasets: [{
              label: 'Temperature (°C)',
              data: reversed.map(r => r.temperature),
              borderColor: 'blue'
            }]
          }
        });
      }
    },
    error: (err) => {
      console.error('Failed to load chart data:', err);
    }
  });
}


}
