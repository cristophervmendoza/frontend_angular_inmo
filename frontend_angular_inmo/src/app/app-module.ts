import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

import { Loader } from './shared/components/loader/loader';
import { Alert } from './shared/components/alert/alert';
import { Dbconnection } from './dbconnection/dbconnection';


@NgModule({
  declarations: [
    App,

    Loader,
    Alert,
    Dbconnection,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners()
  ],
  bootstrap: [App]
})
export class AppModule { }
