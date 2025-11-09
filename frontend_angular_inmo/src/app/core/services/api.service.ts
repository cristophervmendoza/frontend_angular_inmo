import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError, map, catchError, timeout } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl?.replace(/\/+$/, '') || '';

  private readonly defaultHeaders = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  private readonly defaultTimeoutMs = 15000; // 15s

  constructor(private http: HttpClient) { }

  // Helpers
  private buildUrl(path: string): string {
    const cleanPath = path.replace(/^\/+/, '');
    return `${this.baseUrl}/${cleanPath}`;
  }

  private buildParams(params?: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v === null || v === undefined) return;
        if (Array.isArray(v)) {
          v.forEach(val => httpParams = httpParams.append(k, String(val)));
        } else {
          httpParams = httpParams.set(k, String(v));
        }
      });
    }
    return httpParams;
  }

  private handleError(error: HttpErrorResponse) {
    // Normaliza el error para la UI
    const normalized = {
      status: error.status,
      message: error.error?.message || error.message || 'Error de red o servidor',
      details: error.error || null
    };
    return throwError(() => normalized);
  }

  // Genéricos CRUD
  get<T>(path: string, params?: Record<string, any>, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<T> {
    const url = this.buildUrl(path);
    return this.http.get<T>(url, {
      headers: headers ?? this.defaultHeaders,
      params: this.buildParams(params)
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  getPaged<T>(path: string, params?: Record<string, any>, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<PagedResult<T>> {
    const url = this.buildUrl(path);
    return this.http.get<PagedResult<T>>(url, {
      headers: headers ?? this.defaultHeaders,
      params: this.buildParams(params)
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  post<TReq, TRes>(path: string, body: TReq, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<TRes> {
    const url = this.buildUrl(path);
    return this.http.post<TRes>(url, body, {
      headers: headers ?? this.defaultHeaders
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  put<TReq, TRes>(path: string, body: TReq, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<TRes> {
    const url = this.buildUrl(path);
    return this.http.put<TRes>(url, body, {
      headers: headers ?? this.defaultHeaders
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  patch<TReq, TRes>(path: string, body: TReq, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<TRes> {
    const url = this.buildUrl(path);
    return this.http.patch<TRes>(url, body, {
      headers: headers ?? this.defaultHeaders
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  delete<TRes>(path: string, params?: Record<string, any>, headers?: HttpHeaders, timeoutMs = this.defaultTimeoutMs): Observable<TRes> {
    const url = this.buildUrl(path);
    return this.http.delete<TRes>(url, {
      headers: headers ?? this.defaultHeaders,
      params: this.buildParams(params)
    }).pipe(timeout(timeoutMs), catchError(this.handleError));
  }

  // Ejemplos específicos (ajusta paths a tu backend)
  // Empleados
  getEmpleados(params?: { search?: string; estado?: 'activo' | 'inactivo' | 'todos' }): Observable<any[]> {
    return this.get<any[]>('/empleados', params);
  }
  createEmpleado(body: any): Observable<any> {
    return this.post<any, any>('/empleados', body);
  }
  updateEmpleado(id: string, body: any): Observable<any> {
    return this.put<any, any>(`/empleados/${id}`, body);
  }
  deleteEmpleado(id: string): Observable<any> {
    return this.delete<any>(`/empleados/${id}`);
  }

  // Cuentas bloqueadas
  getCuentasBloqueadas(params?: { q?: string; tipo?: 'Cliente' | 'Agente' | 'todos' }): Observable<any[]> {
    return this.get<any[]>('/seguridad/cuentas-bloqueadas', params);
  }
  desbloquearCuenta(idUsuario: number, body: { motivo: string }): Observable<any> {
    return this.post<{ motivo: string }, any>(`/seguridad/cuentas-bloqueadas/${idUsuario}/desbloquear`, body);
  }

  // Utilidades
  descargarArchivo(path: string, params?: Record<string, any>): Observable<Blob> {
    const url = this.buildUrl(path);
    return this.http.get(url, {
      params: this.buildParams(params),
      responseType: 'blob'
    }).pipe(timeout(this.defaultTimeoutMs), catchError(this.handleError));
  }
}
