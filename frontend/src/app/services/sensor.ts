import {Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SensorState } from '../models/sensor-state';

@Injectable({ providedIn: 'root' })
export class SensorService  {
    constructor(private http: HttpClient) {}
    private apiUrl = '/api';
    getSensors(): Observable<SensorState[]> {
        return this.http.get<SensorState[]>(this.apiUrl + '/sensors');
    }

    getReadings(sendorId: string): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl + '/readings/' + sendorId + '?limit=15');
    }

}
