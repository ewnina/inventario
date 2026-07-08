import { Component, EventEmitter, Output, effect, inject, input, signal, computed, OnInit, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssetTypeAttributesService } from '@services/asset-type-attributes.service';
import { AssetTypesService } from '@services/asset-types.service';
import { AssetType, AssetTypeAttribute } from '@models';
import { CardComponent, CardFooterDirective } from '@ui/card/card.component';
import { ButtonActionComponent } from '@ui/button-action/button-action.component';
import { IconComponent } from '../../../shared/icon/icon.component';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import { TableLoadingDirective } from '../../../directive/table-loading.directive';
import { NgClass } from "../../../../../node_modules/@angular/common/types/_common_module-chunk";

@Component({
  selector: 'app-asset-type-attributes-list',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, TableLoadingDirective],
  template: `
            <div class="border border-gray-200 rounded-lg overflow-hidden bg-white">

             

            <div class="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <h3 class="text-sm font-semibold text-gray-700">
                Atributos Registrados
              </h3>
            </div>

            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Orden
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Atributo
                    </th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Tipo
                    </th>
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Obligatorio
                    </th>
                   
                    <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Acciones
                    </th>
                  </tr>
                </thead>

                <tbody class="divide-y divide-gray-100 bg-white" >

                <ng-container *appTableLoading="isLoadingModel(); colspan: 7; message: 'Cargando datos...'">

                  @for (attribute of attributes(); track attribute.id) {

                      <tr class="hover:bg-gray-50">

                        <td class="px-4 py-3 text-sm text-gray-700">
                          {{ attribute.displayOrder }}
                        </td>

                        <td class="px-4 py-3">
                          <div class="font-medium text-gray-900">
                            {{ attribute.attributeName }}
                          </div>
                        </td>

                        <td class="px-4 py-3 text-sm text-gray-600">
                          {{ attribute.dataType }}
                        </td>

                        <td class="px-4 py-3 text-center">
                          @if (attribute.isRequired) {
                          <span class="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                            Sí
                          </span>
                          } @else {
                          <span class="inline-flex rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600">
                            No
                          </span>
                          }
                        </td>

                    

                        <td class="px-4 py-3 text-center">
                          @if (attribute.isActive) {
                          <span class="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                            Activo
                          </span>
                          } @else {
                          <span class="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                            Inactivo
                          </span>
                          }
                        </td>

                        <td class="px-4 py-3">
                          <div class="flex justify-end gap-2">

                            <button type="button" (click)="onSelectedEdit(attribute.id)"
                              class="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition">
                              <app-icon name="pencil" size="sm" />
                            </button>

                            <button type="button" (click)="onSelectedDelete(attribute.id)"
                              class="inline-flex items-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition">
                              <app-icon name="trash" size="sm" />
                            </button>

                          </div>
                        </td>
                      </tr>

                      } @empty {

                      <tr>  
                        <td colspan="7" class="px-4 py-8 text-center text-sm text-gray-500">
                          No existen atributos registrados para este tipo de activo.
                        </td>
                      </tr>

                      }
                   </ng-container>
                </tbody>
              </table>
            </div> 
          </div>
  `
})
export class AssetTypeAttributesListComponent {
  readonly assetTypeId = input<number | null>(null);

  //Eventos
  readonly selectedEdit = output<number>();
  readonly selectedDelete = output<number>();




  private attributesService = inject(AssetTypeAttributesService);

  isLoadingModel = signal(true);



  readonly attributes = toSignal(
    toObservable(this.assetTypeId).pipe(
      switchMap(id => {
        if (id === null) return of([]);
        // Convertimos la Promesa del servicio a Observable para manejar el flujo correctamente
        return this.attributesService.loadByAssetType(id);
      })
    ),
    { initialValue: [] as AssetTypeAttribute[] }
  );



  onSelectedEdit(value: number): void {
    this.selectedEdit.emit(value);
  }

  onSelectedDelete(value: number): void {
    this.selectedDelete.emit(value);
  }


}


