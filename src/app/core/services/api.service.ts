import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})

export class ApiService{

  private readonly http = inject(HttpClient);
  private readonly baseUrl = "http://localhost:8081/api/v1";


  get<T>(path: string, params?: HttpParams){
    return this.http.get<T>(`${this.baseUrl}/${path}`, {params});
  };

  post<T>(path: string, body: unknown){
    return this.http.post<T>(`${this.baseUrl}/${path}`, body);
  }

  put<T>(endpoint: string, body: unknown){
    return this.http.put<T>(`${this.baseUrl}/${endpoint}`, body);
  }

  delete<T>(endpoint: string){
    return this.http.delete<T>(`${this.baseUrl}/${endpoint}`);
  }

}
