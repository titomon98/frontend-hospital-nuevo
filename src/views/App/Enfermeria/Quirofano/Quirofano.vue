<template>
  <b-container fluid>
    <b-alert
      :variant="alertVariant"
      :show="alertCountDown"
      dismissible
      fade
      @dismissed="alertCountDown=0"
      class="bg-white"
    >
      <div class="iq-alert-text">{{ alertText }}</div>
    </b-alert>
    <b-modal id="modal-1-paquetes" ref="modal-1-paquetes" :title-html="tpModal('Agregar paquete a paciente')">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-form>
        <b-form-group label="Paquete:">
          <v-select
            name="paquete"
            v-model="formMedicamento.medicine"
            :options="paquetes"
            :filterable="false"
            placeholder="Seleccione el paquete"
            @search="onSearchPaquetes"
          >
            <template v-slot:spinner="{ loading }">
              <div v-show="loading">Cargando...</div>
            </template>
            <template v-slot:option="option">
              {{ 'Nombre: ' + option.nombre + (puedeVerPrecios ? ' Precio: ' + option.total : '') }}
            </template>
            <template slot="selected-option" slot-scope="option">
              {{ 'Nombre: ' + option.nombre + (puedeVerPrecios ? ' Precio: ' + option.total : '') }}
            </template>
          </v-select>
         </b-form-group>
      </b-form>
      <template #modal-footer="{}">
        <b-button  variant="primary" @click="setPaquete(formMedicamento.medicine)"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('paquete')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-traslado" ref="modal-traslado" :title-html="tpModal('Trasladar paciente')">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6 class="my-4">
        ¿Desea trasladar el paciente: {{ form.nombres }} ?
      </h6>
      <b-form @submit="$event.preventDefault()">
        <b-col >
          <b-form-group label="Área a la que desea trasladar:">
            <b-form-radio-group
                id="radio-group-2"
                v-model="selectedTrasOption"
                :options="optionsTraslado"
                name="radio-options"
              ></b-form-radio-group>
          </b-form-group>
        </b-col>
      </b-form>
      <div>
          Ingrese un motivo para el traslado
        </div>
        <div>
          <b-input id="motivoTraslado" ref="motivoTraslado" v-model="motivoTrasladoEmergencia" />
        </div>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onRelocation()
          "
          >Ingresar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-traslado')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-add-receta" ref="modal-add-receta" :title-html="tpModal('Contenido de receta')" @hidden="avisoModal = ''">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <label class="mb-1">Contenido:</label>
      <b-form-textarea
        v-model="form.receta"
        rows="6"
        max-rows="12"
        placeholder="Ingresar detalle de receta"
      ></b-form-textarea>
      <h5 class="mt-4">RECETAS REGISTRADAS</h5>
      <vuetable
          ref="vuetableRecetas"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseReceta"
          :query-params="makeQueryParamsReceta"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="[...fieldsReceta, { name: '__slot:imprimir', title: '' }]"
          pagination-path
          @vuetable:pagination-data="onPaginationDataReceta"
          :row-class="tituloVer === 'Ver notas de enfermería del paciente' ? getRowClass : () => ''"
        >
          <template slot="imprimir" slot-scope="props">
            <b-button size="sm" variant="outline-primary" title="Imprimir receta (media carta)" @click="imprimirReceta(props.rowData, pacienteActual)"><i class="ri-printer-line"></i> Imprimir</b-button>
          </template>
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationReceta"
          @vuetable-pagination:change-page="onChangePageReceta"
        />
      <template #modal-footer="{}">
        <b-button variant="primary" @click="saveReceta()"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('add-receta')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-add-evolucion" ref="modal-add-evolucion" :title-html="tpModal('Evolución de paciente')" @hidden="avisoModal = ''; cancelarEdicionNota()">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <b-form-textarea
        v-model="form.evolucion"
        rows="6"
        max-rows="12"
        placeholder="Ingresar evolución de paciente"
      ></b-form-textarea>
      <div v-if="notaEditando" class="small text-warning mt-1">Editando una nota ya registrada. <b-link @click="cancelarEdicionNota">Cancelar edición</b-link></div>
      <h5 class="mt-4">EVOLUCIONES REGISTRADAS</h5>
      <vuetable
          ref="vuetableRecetas"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseReceta"
          :query-params="makeQueryParamsReceta"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="[...fieldsReceta, { name: '__slot:acciones', title: '' }]"
          pagination-path
          @vuetable:pagination-data="onPaginationDataReceta"
          :row-class="tituloVer === 'Ver notas de enfermería del paciente' ? getRowClass : () => ''"
        >
          <template slot="acciones" slot-scope="props">
            <div v-if="puedeEditarNota(props.rowData)" class="text-nowrap">
              <b-button size="sm" variant="outline-primary" title="Editar" @click="editarNota('evoluciones', 'evolucion', props.rowData)"><i class="ri-edit-line"></i></b-button>
              <b-button size="sm" variant="outline-danger" title="Anular" @click="anularNota('evoluciones', props.rowData)"><i class="ri-delete-bin-line"></i></b-button>
            </div>
          </template>
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationReceta"
          @vuetable-pagination:change-page="onChangePageReceta"
        />
      <template #modal-footer="{}">
        <b-button variant="primary" @click="saveEvolucion()"
          >{{ notaEditando ? 'Guardar cambios' : 'Guardar' }}</b-button
        >
        <b-button variant="danger" @click="closeModal('add-evolucion')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-add-orden" ref="modal-add-orden" :title-html="tpModal('Orden médica')" @hidden="avisoModal = ''; cancelarEdicionNota()">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <b-form-textarea
        v-model="form.orden"
        rows="6"
        max-rows="12"
        placeholder="Agregar órden médica"
      ></b-form-textarea>
      <div v-if="notaEditando" class="small text-warning mt-1">Editando una nota ya registrada. <b-link @click="cancelarEdicionNota">Cancelar edición</b-link></div>
      <h5 class="mt-4">ÓRDENES MÉDICAS REGISTRADAS</h5>
      <vuetable
          ref="vuetableRecetas"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseReceta"
          :query-params="makeQueryParamsReceta"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="[...fieldsReceta, { name: '__slot:acciones', title: '' }]"
          pagination-path
          @vuetable:pagination-data="onPaginationDataReceta"
          :row-class="tituloVer === 'Ver notas de enfermería del paciente' ? getRowClass : () => ''"
        >
          <template slot="acciones" slot-scope="props">
            <div v-if="puedeEditarNota(props.rowData)" class="text-nowrap">
              <b-button size="sm" variant="outline-primary" title="Editar" @click="editarNota('ordenes', 'orden', props.rowData)"><i class="ri-edit-line"></i></b-button>
              <b-button size="sm" variant="outline-danger" title="Anular" @click="anularNota('ordenes', props.rowData)"><i class="ri-delete-bin-line"></i></b-button>
            </div>
          </template>
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationReceta"
          @vuetable-pagination:change-page="onChangePageReceta"
        />
      <template #modal-footer="{}">
        <b-button variant="primary" @click="saveOrden()"
          >{{ notaEditando ? 'Guardar cambios' : 'Guardar' }}</b-button
        >
        <b-button variant="danger" @click="closeModal('add-orden')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-add-notas-enfermeria" ref="modal-add-notas-enfermeria" :title-html="tpModal('Notas de enfermería')" @hidden="avisoModal = ''">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <label class="mb-1">Contenido:</label>
      <b-form-textarea
        v-model="form.notas"
        rows="6"
        max-rows="12"
        placeholder="Indicar nota de enfermería"
      ></b-form-textarea>
      <h5 class="mt-4">NOTAS DE ENFERMERÍA REGISTRADAS</h5>
      <vuetable
          ref="vuetableRecetas"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseReceta"
          :query-params="makeQueryParamsReceta"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="fieldsReceta"
          pagination-path
          @vuetable:pagination-data="onPaginationDataReceta"
          :row-class="tituloVer === 'Ver notas de enfermería del paciente' ? getRowClass : () => ''"
        >
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationReceta"
          @vuetable-pagination:change-page="onChangePageReceta"
        />
      <template #modal-footer="{}">
        <b-button variant="primary" @click="saveNotas()"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('add-notas-enfermeria')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-add-servicio" ref="modal-add-servicio" :title-html="tpModal('Añadir consumo de servicio')" @hidden="avisoModal = ''">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError = 0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <b-form @submit="$event.preventDefault()">
        <b-form-group label="Servicio a agregar:">
          <v-select
            name="servicio"
            v-model="servicio"
            :options="servicios"
            :filterable="false"
            placeholder="Seleccione un servicio a agregar"
            @search="onSearchServicios"
          >
            <template v-slot:option="option" v-if="puedeVerPrecios">
              {{ option.descripcion + ' - Precio: ' + option.precio }}
            </template>
            <template v-slot:option="option" v-else>
              {{ option.descripcion }}
            </template>
            <template v-slot:selected-option="option" v-if="puedeVerPrecios">
              {{ option.descripcion + ' - Precio: ' + option.precio }}
            </template>
            <template v-slot:selected-option="option" v-else>
              {{ option.descripcion }}
            </template>
          </v-select>
        </b-form-group>
        <b-form-group v-if="!esOxigenoHora && !esOxigenoCilindro" label="Cantidad:">
          <b-form-input
            type="number"
            v-model="form.cantidad"
            placeholder="Ingrese la cantidad"
            min="1"
          ></b-form-input>
        </b-form-group>
        <!-- Oxígeno por hora: se cobra por tiempo (horas + minutos). -->
        <b-form-group v-if="esOxigenoHora" label="Tiempo de uso:">
          <b-row>
            <b-col><b-form-input type="number" min="0" v-model.number="oxigenoHoras" placeholder="Horas"></b-form-input></b-col>
            <b-col><b-form-input type="number" min="0" max="59" v-model.number="oxigenoMinutos" placeholder="Minutos"></b-form-input></b-col>
          </b-row>
        </b-form-group>
        <!-- Oxígeno por cilindro: se cobra la fracción del cilindro. -->
        <b-form-group v-if="esOxigenoCilindro" label="Cantidad de cilindro:">
          <b-form-select v-model.number="oxigenoFraccion" :options="[
            { value: 0.25, text: '1/4 de cilindro' },
            { value: 0.5, text: '1/2 cilindro' },
            { value: 0.75, text: '3/4 de cilindro' },
            { value: 1, text: '1 cilindro' }
          ]"></b-form-select>
        </b-form-group>
        <!-- Solo para servicios de personal (id 9-14): elegir personal de sala
             para saber quien estuvo ayudando. -->
        <b-form-group v-if="esServicioPersonal" label="Personal de sala:">
          <Multiselect
            v-model="selectedPersonal"
            :options="personalOptions"
            :multiple="true"
            :close-on-select="false"
            :clear-on-select="false"
            :preserve-search="true"
            placeholder="Seleccione el personal de sala"
            label="nombre"
            track-by="id"
          >
            <template v-slot:option="{ option }">
              <div class="custom-option">
                <strong>{{ option.nombre }}</strong>
                <small v-if="option.categoria"> -- {{ option.categoria }}</small>
              </div>
            </template>
          </Multiselect>
        </b-form-group>
      </b-form>
      <h5 class="mt-4">SERVICIOS REGISTRADOS</h5>
      <vuetable
          ref="vuetableConsumos"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseConsumo"
          :query-params="makeQueryParamsConsumo"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="[1, 3].includes(Number(currentUser.user_type)) ? fieldsConsumo : fieldsConsumo2"
          pagination-path
          @vuetable:pagination-data="onPaginationDataConsumo"
        >
          <template slot="acciones" slot-scope="props">
            <b-button v-if="[1, 3].includes(Number(currentUser.user_type))" size="sm" variant="danger" title="Eliminar servicio" @click="eliminarServicioRealizado(props.rowData)"><i class="ri-delete-bin-line"></i></b-button>
          </template>
        </vuetable>
        <h6 class="text-right mt-2" v-if="[1, 3].includes(Number(currentUser.user_type))">Total de servicios: Q{{ totalServicios }}</h6>
        <vuetable-pagination-bootstrap
          ref="paginationConsumo"
          @vuetable-pagination:change-page="onChangePageConsumo"
        />
      <template #modal-footer="{}">
        <b-button variant="primary" @click="saveServicio"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('add-servicio')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <!-- Queda abierto al guardar; con datos escritos solo se cierra con Cancelar o la X. -->
    <b-modal id="modal-add-honorarios" size="xl" ref="modal-add-honorarios" :title-html="tpModal('Agregar honorarios a medico')"
      :no-close-on-backdrop="honorarioConDatos" :no-close-on-esc="honorarioConDatos" @hidden="limpiarHonorario">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>
      <b-alert :show="!!honorarioOk" variant="success" dismissible @dismissed="honorarioOk = ''">{{ honorarioOk }}</b-alert>
      <b-form  @submit="$event.preventDefault()">
        <b-form-group label="Seleccionar Medico">
          <v-select
            v-model="honorario.medico"
            :options="medicos"
            item-text="nombre"
            item-value="id"
            label="nombre"
            :filterable="false"
            placeholder="Seleccione un médico"
            @search="onSearchMedicos"
            required
          >
            <template v-slot:option="option">
              {{ option.nombre }}
            </template>
            <template slot="selected-option" slot-scope="option">
              {{ option.nombre }}
            </template>
          </v-select>
        </b-form-group>
        <b-form-group label="Descripción">
          <b-form-textarea
            v-model="honorario.descripcion"
            placeholder="Ingrese una descripción"
          ></b-form-textarea>
        </b-form-group>
        <b-form-group label="Total de honorarios">
          <b-form-input
            v-model.trim="honorario.total"
            placeholder="Ingresar Total Honorarios"
            type="number"
            required
          ></b-form-input>
        </b-form-group>
      </b-form>
        <h5 class="mt-4">HONORARIOS REGISTRADOS</h5>
      <b-table striped hover small responsive :items="honorarios" :fields="fieldsHonorarios">
        <template #cell(medico)="row">
          {{ row.item.medico }}
        </template>
        <template #cell(descripcion)="row">
          <b-form-input
            v-if="[1, 3, 9, 10, 11].includes(currentUser.user_type)"
            v-model="row.item.descripcion"
            size="sm"
            style="min-width:140px;"
            @keyup.enter="updateHonorarioTotal(row.item)"
          />
          <span v-else>{{ row.item.descripcion }}</span>
        </template>
        <template #cell(total)="row">
          <div v-if="[1, 3, 9, 10, 11].includes(currentUser.user_type)" class="d-flex align-items-center" style="gap:6px;">
            <b-form-input
              v-model="row.item.total"
              type="number"
              size="sm"
              style="width:100px; min-width:100px;"
              @keyup.enter="updateHonorarioTotal(row.item)"
            />
            <b-button size="sm" variant="primary" @click="updateHonorarioTotal(row.item)">
              <i class="ri-save-line"></i>
            </b-button>
          </div>
          <span v-else>{{ row.item.total }}</span>
        </template>
        <template #cell(acciones)="row">
          <b-button
            v-if="[1, 3].includes(currentUser.user_type)"
            size="sm"
            variant="danger"
            @click="eliminarHonorario(row.item)"
          >Eliminar</b-button>
        </template>
      </b-table>

      <h4>
        Total de honorarios: {{ honorarios.reduce((acc, item) => acc + parseFloat(item.total || 0), 0).toFixed(2) }}
      </h4>

      <b-pagination
        v-if="pagination.total > 0"
        v-model="pagination.currentPage"
        :total-rows="pagination.total"
        :per-page="pagination.perPage"
        @change="onChangePageHonorario"
      ></b-pagination>
      <template #modal-footer>
          <b-button variant="primary" @click="agregarHonorario()">Guardar</b-button>
          <b-button variant="danger" @click="closeModal('add-honorarios')">Cerrar</b-button>
        </template>
    </b-modal>
    <b-modal id="modal-4-nota" ref="modal-4-nota" :title-html="tpModal('Agregar nota de ingreso')" size="lg">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <template>
        <div>
          <b-card>
            <b-card-body>
              <b-form-group label="Nota de ingreso:">
                <b-form-textarea
                  v-model.trim="form.motivo"
                  placeholder="Ingresar nota de ingreso a hospital"
                  rows="10"
                ></b-form-textarea>
              </b-form-group>
            </b-card-body>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="
          onMotivoAssignment()
        "
          >Agregar nota de ingreso</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-4-nota')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-5-nota" ref="modal-5-nota" :title-html="tpModal('Agregar nota de egreso')" size="lg">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <template>
        <div>
          <b-card>
            <b-card-body>
              <b-form-group label="Nota de egreso:">
                <b-form-textarea
                  v-model.trim="form.motivo_egreso"
                  placeholder="Ingresar nota de egreso"
                  rows="10"
                ></b-form-textarea>
              </b-form-group>
            </b-card-body>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="
          onMotivoEgresoAssignment()
        "
          >Agregar nota de egreso</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-5-nota')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal size="lg" id="modal-ver-resultados" ref="modal-ver-resultados" :title-html="tpModal('Ver Resultados')">
      <template v-if="resultados">
        <b-table small striped hover :items="resultados" :fields="campos">
          <template #cell(fecha_hora)="data">
            {{ new Date(data.item.fecha_hora).toLocaleString([], { timeZone: 'America/Guatemala' }) }}
          </template>
        </b-table>
      </template>
      <template v-else>
        <p class="text-center">No hay resultados para mostrar</p>
      </template>
    </b-modal>
    <b-modal id="modal-sala-operaciones" size="lg" ref="modal-sala-operaciones" :title-html="tpModal('Servicio sala de operaciones')">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-row class="ml-2">
            <b-col md="6">
              <b-form-group label="Categoria sala operaciones">
                <b-form-radio v-model="salaOperaciones.categoria" value="Cirugia menor" @change="changeCheck" name="customRadio1">Cirugía menor</b-form-radio>
                <b-form-radio v-model="salaOperaciones.categoria" value="Cirugia media" @change="changeCheck" name="customRadio1">Cirugía media</b-form-radio>
                <b-form-radio v-model="salaOperaciones.categoria" value="Cirugia mayor" @change="changeCheck" name="customRadio1">Cirugía mayor </b-form-radio>
                <b-form-radio v-model="salaOperaciones.categoria" value="Parto" @change="changeCheck" name="customRadio1">Parto</b-form-radio>
                <b-form-radio v-model="salaOperaciones.categoria" value="Legrado" @change="changeCheck" name="customRadio1">Legrado</b-form-radio>
              </b-form-group>
            </b-col>
            <b-col md="6">
              <b-form-group v-if="isCirugiaMayorOMedia" label="Cobro Oximetro / Cauterio">
                <b-form-checkbox v-model="salaOperaciones.oximetro">Oxímetro </b-form-checkbox>
                <b-form-checkbox v-model="salaOperaciones.cauterio" :disabled="isCirugiaMayorOMedia">Cauterio </b-form-checkbox>
                <b-form-checkbox v-model="salaOperaciones.monitor" :disabled="isCirugiaMayorOMedia">Monitor </b-form-checkbox>
              </b-form-group>
              <b-form-group v-if="!isCirugiaMayorOMedia" label="Oxímetro / Cauterio">
                <b-form-checkbox v-model="salaOperaciones.oximetro" >Oxímetro</b-form-checkbox>
                <b-form-checkbox v-model="salaOperaciones.cauterio" >Cauterio</b-form-checkbox>
                <b-form-checkbox v-model="salaOperaciones.monitor" >Monitor</b-form-checkbox>
              </b-form-group>
              <b-form-group label="Duración Horas : Minutos">
                <b-row>
                  <b-col md="6">
                    <b-form-input type="number" v-model="salaOperaciones.horas" min="2" placeholder="Horas"></b-form-input>
                  </b-col>
                  <b-col md="6" v-if="salaOperaciones.horas == 2">
                    <b-form-input type="number" v-model.trim="$v.salaOperaciones.minutos.$model" :min=30 :max=59 placeholder="Minutos"></b-form-input>
                  </b-col>
                  <b-col md="6" v-else-if="salaOperaciones.horas > 2">
                    <b-form-input type="number" v-model.trim="$v.salaOperaciones.minutos.$model" :min=0 :max=59 placeholder="Minutos"></b-form-input>
                  </b-col>
                </b-row>
              </b-form-group>
            </b-col>
      </b-row>
      <b-row class="ml-2">
        <b-col md="12">
          <b-form-group label="Historial sala de operaciones">
            <table class="table table-striped">
              <thead>
                <tr>
                  <th>Descripción</th>
                  <th>Tiempo</th>
                  <th v-if="puedeVerPrecios">Total</th>
                  <th>Agregado por</th>
                  <th v-if="[1, 3].includes(currentUser.user_type)">Acciones</th>
                </tr>
              </thead>

              <tbody>
                <tr v-if="loadingSala">
                  <td colspan="5" class="text-center">Cargando...</td>
                </tr>

                <tr v-else-if="salas.length === 0">
                  <td colspan="5" class="text-center">No hay registros</td>
                </tr>

                <tr v-for="item in salas" :key="item.id">
                  <td>{{ item.descripcion }}</td>
                  <td>{{ item.horas }}</td>
                  <td v-if="puedeVerPrecios">Q {{ item.total }}</td>
                  <td>{{ item.created_by }}</td>
                  <td v-if="[1, 3].includes(currentUser.user_type)">
                    <b-button size="sm" variant="warning" class="mr-1" @click="abrirEditarSala(item)">Editar</b-button>
                    <b-button size="sm" variant="danger" @click="eliminarSala(item)">Eliminar</b-button>
                  </td>
                </tr>
              </tbody>
            </table>
          </b-form-group>
        </b-col>

      </b-row>
      <template #modal-footer>
        <div class="ml-auto"> <span v-if="puedeVerPrecios" class="mr-2">Total: Q{{ TotalAPagar }}</span></div>
          <b-button variant="primary" @click="addSalaOperaciones()">Cobrar</b-button>
          <b-button variant="danger" @click="closeModal('sala-operaciones')">Cancelar</b-button>
        </template>
    </b-modal>
    <b-modal id="modal-editar-sala" ref="modal-editar-sala" size="lg" :title-html="tpModal('Editar sala de operaciones')">
      <p class="text-muted">Corregí la sala (categoría, tiempo y adicionales) y el costo se recalcula. También podés fijar un total manual por cobro extra o descuento. El cambio queda registrado en Gerencia (quién y cuándo).</p>
      <b-form-group label="Categoría">
        <b-form-radio v-model="editarSalaForm.categoria" value="Cirugia menor" @change="calcularTotalEditar">Cirugía menor</b-form-radio>
        <b-form-radio v-model="editarSalaForm.categoria" value="Cirugia media" @change="calcularTotalEditar">Cirugía media</b-form-radio>
        <b-form-radio v-model="editarSalaForm.categoria" value="Cirugia mayor" @change="calcularTotalEditar">Cirugía mayor</b-form-radio>
        <b-form-radio v-model="editarSalaForm.categoria" value="Parto" @change="calcularTotalEditar">Parto</b-form-radio>
        <b-form-radio v-model="editarSalaForm.categoria" value="Legrado" @change="calcularTotalEditar">Legrado</b-form-radio>
      </b-form-group>
      <b-form-group label="Adicionales">
        <b-form-checkbox v-model="editarSalaForm.oximetro" @change="calcularTotalEditar">Oxímetro</b-form-checkbox>
        <b-form-checkbox v-model="editarSalaForm.cauterio" @change="calcularTotalEditar">Cauterio</b-form-checkbox>
        <b-form-checkbox v-model="editarSalaForm.monitor" @change="calcularTotalEditar">Monitor</b-form-checkbox>
      </b-form-group>
      <b-row>
        <b-col md="6">
          <b-form-group label="Horas">
            <b-form-input type="number" min="2" v-model="editarSalaForm.horas" @input="calcularTotalEditar"></b-form-input>
          </b-form-group>
        </b-col>
        <b-col md="6">
          <b-form-group label="Minutos">
            <b-form-input type="number" min="0" max="59" v-model="editarSalaForm.minutos" @input="calcularTotalEditar"></b-form-input>
          </b-form-group>
        </b-col>
      </b-row>
      <div class="mb-2">
        <span class="mr-3">Total actual: <strong>Q {{ editarSalaForm.total_anterior }}</strong></span>
        <span>Total sugerido: <strong>Q {{ editarSalaForm.totalSugerido }}</strong></span>
      </div>
      <b-form-group label="Total a cobrar (Q)">
        <b-form-input type="number" min="0" v-model="editarSalaForm.total_nuevo" placeholder="Total a cobrar"></b-form-input>
        <small class="text-muted">Por defecto es el sugerido; cambialo solo para un cobro extra o descuento.</small>
      </b-form-group>
      <b-form-group label="Motivo del ajuste">
        <b-form-input v-model="editarSalaForm.motivo" placeholder="Ej. era sala mayor, cobro extra, descuento"></b-form-input>
      </b-form-group>
      <template #modal-footer>
        <b-button variant="primary" :disabled="guardandoEditarSala" @click="guardarEditarSala()">Guardar</b-button>
        <b-button variant="danger" @click="$bvModal.hide('modal-editar-sala')">Cancelar</b-button>
      </template>
    </b-modal>
    <b-modal id="modal-1-movimiento" size="xl" ref="modal-1-movimiento" :title-html="tpModal('Agregar Consumo')" @shown="openModal2" @hidden="limpiarConsumosTemporales">
      <!-- Alerta -->
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>

      <b-form @submit.prevent>
        <!-- Selección de tipo de insumo -->
        <b-form-group label="Agregar Insumo:">
          <br>
          <b-row class="ml-5 mt-negativo-r1">
            <b-col md="3">
              <input type="radio" id="medicamento" value="0" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="medicamento" class="ml-1">Medicamento</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="anestesico" value="3" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="anestesico" class="ml-1">Anestésico</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="quirurgico" value="1" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="quirurgico" class="ml-1">Quirúrgico</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="uso_comun" value="2" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="uso_comun" class="ml-1">Uso común</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="otros" value="4" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="otros" class="ml-1">Otros</label>
            </b-col>
          </b-row>

          <!-- Selector de insumo -->
          <!-- Otros: cargo manual (detalle + monto) que se suma a material quirurgico -->
          <b-row v-if="form.selected_insumo === '4'" class="mt-2">
            <b-col md="7"><b-form-input v-model="otro.detalle" maxlength="200" placeholder="Detalle (ej. Cuadre de cuenta de seguro)"></b-form-input></b-col>
            <b-col md="3"><b-form-input v-model="otro.monto" type="number" min="0" step="0.01" placeholder="Monto (Q)"></b-form-input></b-col>
            <b-col md="2"><b-button variant="primary" @click="agregarOtro">Agregar</b-button></b-col>
          </b-row>
          <v-select
            v-else
            name="medicamentos"
            v-model.trim="$v.formMe.id_medicine.$model"
            :options="insumosActuales"
            :filterable="true"
            :reduce="med => med.value"
            :state="!$v.formMe.id_medicine.$error"
            placeholder="Seleccione el insumo"
            label="text"
            @input="onSeleccionarInsumo"
          ></v-select>
        </b-form-group>

        <!-- Tabla de insumos seleccionados -->
        <h5 class="mt-3">INSUMOS SELECCIONADOS</h5>
        <b-table
          striped
          hover
          :items="consumosTemporales"
          :fields="camposInsumosSeleccionados"
          small
        >
          <template #cell(cantidad)="row">
            <b-form-input
              type="number"
              v-model="row.item.cantidad"
              :disabled="row.item.tipo === '4'"
              :min="1"
              :max="row.item.inventariado === 'INVENTARIADO' ? row.item.existencias : null"
              placeholder="Cantidad"
              @input="limitarCantidad(row.item)"
            ></b-form-input>
          </template>

          <template #cell(acciones)="row">
            <b-button variant="danger" size="sm" @click="eliminarDeLista(row.item.id)">Eliminar</b-button>
          </template>
        </b-table>

        <!-- Tabla de consumos ya registrados -->
        <h5 class="mt-4">CONSUMOS REALIZADOS</h5>
        <b-tabs content-class="mt-3" @input="consumoTabIndex = $event">
          <b-tab title="Medicamento" active>
            <vuetable
              ref="vuetableConsumoInsumos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoMedicamento"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
               data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="camposMedicamento1"
              :row-class="getRowClass"
            >
              <template slot="acciones" slot-scope="props">
                <b-button v-if="[1, 3].includes(currentUser.user_type)" size="sm" variant="danger" title="Eliminar consumo" @click="eliminarConsumoRealizado(props.rowData, 1)"><i class="ri-delete-bin-line"></i></b-button>
              </template>
              <template slot="precio_venta" slot-scope="props">
                <span>{{ props.rowData.precio_venta }}</span>
                <i
                  v-if="esPrecioCero(props.rowData.precio_venta)"
                  v-b-tooltip.hover
                  title="Este consumo se aplicó como parte de un paquete, por eso su precio unitario es Q0."
                  class="ri-information-line"
                  style="color: #000; cursor: help; margin-left: 4px;"
                ></i>
              </template>
            </vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de medicamentos: {{ totalMedicamentos }}</h4>
          </b-tab>

          <b-tab title="Anestésicos">
            <vuetable
              ref="vuetableConsumoInsumosAnestesicos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoAnestesicos"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
               data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="camposMedicamento1"
              :row-class="getRowClass"
            >
              <template slot="acciones" slot-scope="props">
                <b-button v-if="[1, 3].includes(currentUser.user_type)" size="sm" variant="danger" title="Eliminar consumo" @click="eliminarConsumoRealizado(props.rowData, 1)"><i class="ri-delete-bin-line"></i></b-button>
              </template>
              <template slot="precio_venta" slot-scope="props">
                <span>{{ props.rowData.precio_venta }}</span>
                <i
                  v-if="esPrecioCero(props.rowData.precio_venta)"
                  v-b-tooltip.hover
                  title="Este consumo se aplicó como parte de un paquete, por eso su precio unitario es Q0."
                  class="ri-information-line"
                  style="color: #000; cursor: help; margin-left: 4px;"
                ></i>
              </template>
            </vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de anestésicos: {{ totalAnestesicos }}</h4>
          </b-tab>

          <b-tab title="Quirúrgico">
            <vuetable
              ref="vuetableConsumoQuirurgicos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoQuirurgico"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="camposQuirurgico1"
              :row-class="getRowClass"
            >
              <template slot="acciones" slot-scope="props">
                <b-button v-if="[1, 3].includes(currentUser.user_type)" size="sm" variant="danger" title="Eliminar consumo" @click="eliminarConsumoRealizado(props.rowData, 3)"><i class="ri-delete-bin-line"></i></b-button>
              </template>
              <template slot="precio_venta" slot-scope="props">
                <span>{{ props.rowData.precio_venta }}</span>
                <i
                  v-if="esPrecioCero(props.rowData.precio_venta)"
                  v-b-tooltip.hover
                  title="Este consumo se aplicó como parte de un paquete, por eso su precio unitario es Q0."
                  class="ri-information-line"
                  style="color: #000; cursor: help; margin-left: 4px;"
                ></i>
              </template>
            </vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de material quirúrgico: {{ totalQuirurgico }}</h4>
          </b-tab>

          <b-tab title="Común">
            <vuetable
              ref="vuetableConsumoComunes"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoComun"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="camposComun1"
              :row-class="getRowClass"
            >
              <template slot="acciones" slot-scope="props">
                <b-button v-if="[1, 3].includes(currentUser.user_type)" size="sm" variant="danger" title="Eliminar consumo" @click="eliminarConsumoRealizado(props.rowData, 2)"><i class="ri-delete-bin-line"></i></b-button>
              </template>
              <template slot="precio_venta" slot-scope="props">
                <span>{{ props.rowData.precio_venta }}</span>
                <i
                  v-if="esPrecioCero(props.rowData.precio_venta)"
                  v-b-tooltip.hover
                  title="Este consumo se aplicó como parte de un paquete, por eso su precio unitario es Q0."
                  class="ri-information-line"
                  style="color: #000; cursor: help; margin-left: 4px;"
                ></i>
              </template>
            </vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de material común: {{ totalComun }}</h4>
          </b-tab>
        </b-tabs>
      </b-form>

      <!-- Footer -->
      <template #modal-footer>
        <h4 v-if="puedeVerPrecios">Total de consumos: {{ granTotalConsumos }}</h4>
        <div class="mt-2 mb-3">
          <div v-for="r in resumenRevisiones" :key="r.titulo" class="mb-1">
            <b-badge :variant="r.variante" style="text-transform: none">{{ r.titulo }}: {{ r.texto }}</b-badge>
            <span v-if="r.por" class="ml-2 text-muted">por {{ r.por }}</span>
          </div>
          <div v-if="puedeRevisarConsumos" class="mt-2">
            <revisar-consumos :id-cuenta="revisionConsumos.idCuenta" movimiento="SALIDAQ" :rubro="rubroConsumoActivo" @finalizado="onRevisionFinalizada" />
          </div>
        </div>
        <b-button variant="primary" :disabled="guardandoConsumos" @click="onSave">
          <b-spinner small v-if="guardandoConsumos"></b-spinner>
          {{ guardandoConsumos ? 'Guardando...' : 'Guardar' }}
        </b-button>
        <b-button variant="danger" @click="closeModal('save')">Cerrar</b-button>
      </template>
    </b-modal>
    <b-modal id="modal-1-movimiento2" size="xl" ref="modal-1-movimiento2" :title-html="tpModal('Agregar Consumo')" @shown="openModal2" @hidden="limpiarConsumosTemporales">
      <!-- Alerta -->
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-alert :show="!!avisoModal" variant="success" dismissible @dismissed="avisoModal = ''">{{ avisoModal }}</b-alert>

      <b-form @submit.prevent>
        <!-- Selección de tipo de insumo -->
        <b-form-group label="Agregar Insumo:">
          <br>
          <b-row class="ml-5 mt-negativo-r1">
            <b-col md="3">
              <input type="radio" id="medicamento" value="0" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="medicamento" class="ml-1">Medicamento</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="anestesico" value="3" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="anestesico" class="ml-1">Anestésico</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="quirurgico" value="1" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="quirurgico" class="ml-1">Quirúrgico</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="uso_comun" value="2" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="uso_comun" class="ml-1">Uso común</label>
            </b-col>
            <b-col md="3">
              <input type="radio" id="otros" value="4" v-model="$v.form.selected_insumo.$model" @change="onSelectChange"/>
              <label for="otros" class="ml-1">Otros</label>
            </b-col>
          </b-row>

          <!-- Selector de insumo -->
          <!-- Otros: cargo manual (detalle + monto) que se suma a material quirurgico -->
          <b-row v-if="form.selected_insumo === '4'" class="mt-2">
            <b-col md="7"><b-form-input v-model="otro.detalle" maxlength="200" placeholder="Detalle (ej. Cuadre de cuenta de seguro)"></b-form-input></b-col>
            <b-col md="3"><b-form-input v-model="otro.monto" type="number" min="0" step="0.01" placeholder="Monto (Q)"></b-form-input></b-col>
            <b-col md="2"><b-button variant="primary" @click="agregarOtro">Agregar</b-button></b-col>
          </b-row>
          <v-select
            v-else
            name="medicamentos"
            v-model.trim="$v.formMe.id_medicine.$model"
            :options="insumosActuales"
            :filterable="true"
            :reduce="med => med.value"
            :state="!$v.formMe.id_medicine.$error"
            placeholder="Seleccione el insumo"
            label="text"
            @input="onSeleccionarInsumo"
          ></v-select>
        </b-form-group>

        <!-- Tabla de insumos seleccionados -->
        <h5 class="mt-3">INSUMOS SELECCIONADOS</h5>
        <b-table
          striped
          hover
          :items="consumosTemporales"
          :fields="camposInsumosSeleccionados"
          small
        >
          <template #cell(cantidad)="row">
            <b-form-input
              type="number"
              v-model="row.item.cantidad"
              :disabled="row.item.tipo === '4'"
              :min="1"
              :max="row.item.inventariado === 'INVENTARIADO' ? row.item.existencias : null"
              placeholder="Cantidad"
              @input="limitarCantidad(row.item)"
            ></b-form-input>
          </template>

          <template #cell(acciones)="row">
            <b-button variant="danger" size="sm" @click="eliminarDeLista(row.item.id)">Eliminar</b-button>
          </template>
        </b-table>

        <!-- Tabla de consumos ya registrados -->
        <h5 class="mt-4">CONSUMOS REALIZADOS</h5>
        <b-tabs content-class="mt-3" @input="consumoTabIndex = $event">
          <b-tab title="Medicamento" active>
            <vuetable
              ref="vuetableConsumoInsumos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoMedicamento"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoMedicamento2"
              :row-class="getRowClass"
            ></vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de medicamentos: {{ totalMedicamentos }}</h4>
          </b-tab>

          <b-tab title="Anestésicos">
            <vuetable
              ref="vuetableConsumoInsumosAnestesicos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoAnestesicos"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
               data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoMedicamento2"
              :row-class="getRowClass"
            ></vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de anestésicos: {{ totalAnestesicos }}</h4>
          </b-tab>

          <b-tab title="Quirúrgico">
            <vuetable
              ref="vuetableConsumoQuirurgicos"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoQuirurgico"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoQuirurgico2"
              :row-class="getRowClass"
            ></vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de material quirúrgico: {{ totalQuirurgico }}</h4>
          </b-tab>

          <b-tab title="Común">
            <vuetable
              ref="vuetableConsumoComunes"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiBaseConsumoComun"
              @vuetable:pagination-data="onPaginationDataConsumo"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
               pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumo2"
              :row-class="getRowClass"
            ></vuetable>
            <vuetable-pagination-bootstrap
              ref="paginationConsumo"
              @vuetable-pagination:change-page="onChangePageConsumo"
            />
            <h4 v-if="puedeVerPrecios">Total de material común: {{ totalComun }}</h4>
          </b-tab>
        </b-tabs>
      </b-form>

      <!-- Footer -->
      <template #modal-footer>
        <h4 v-if="puedeVerPrecios">Total de consumos: {{ granTotalConsumos }}</h4>
        <div class="mt-2 mb-3">
          <div v-for="r in resumenRevisiones" :key="r.titulo" class="mb-1">
            <b-badge :variant="r.variante" style="text-transform: none">{{ r.titulo }}: {{ r.texto }}</b-badge>
            <span v-if="r.por" class="ml-2 text-muted">por {{ r.por }}</span>
          </div>
          <div v-if="puedeRevisarConsumos" class="mt-2">
            <revisar-consumos :id-cuenta="revisionConsumos.idCuenta" movimiento="SALIDAQ" :rubro="rubroConsumoActivo" @finalizado="onRevisionFinalizada" />
          </div>
        </div>
        <b-button variant="primary" :disabled="guardandoConsumos" @click="onSave">
          <b-spinner small v-if="guardandoConsumos"></b-spinner>
          {{ guardandoConsumos ? 'Guardando...' : 'Guardar' }}
        </b-button>
        <b-button variant="danger" @click="closeModal('save2')">Cerrar</b-button>
      </template>
    </b-modal>
    <b-modal id="modal_agregar" size="xl" ref="modal_agregar" :title-html="tpModal('Ingresar nuevo examen')" @hidden="limpiarExamenModal">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-form @submit="$event.preventDefault()">
        <b-row class="ml-2">
          <b-col md="3">
            <FechaRealizacionExamen v-model="formExamen.fecha_realizacion" :seleccionados="selectedExamenes" @repreciar="selectedExamenes = $event" />
          </b-col>
          <b-col md="3">
            <b-form-group label="Nombre del medico:">
              <v-select
                name="medico"
                v-model="formExamen.comision"
                :options="medicos"
                :filterable="false"
                placeholder="Seleccione el médico"
                @search="onSearchMedicos"
              >
                <template v-slot:option="option">
                  {{ option.nombre}}
                </template>
                <template slot="selected-option" slot-scope="option">
                  {{option.nombre}}
                </template>
              </v-select>
            </b-form-group>
          </b-col>
        </b-row>
        <b-row class="ml-2">
          <b-col md="6">
            <b-form-group label="Tipo de Examen:">
              <!-- v-select (como el de médico): el desplegable flota y no se encima con la tabla. -->
              <v-select
                :value="selectedExamenes"
                @input="agregarExamenesSeleccionados"
                :options="examenes_almacenadosCache"
                :clearable="false"
                :filterable="false"
                multiple
                label="nombre"
                placeholder="Seleccione los exámenes"
                @search="onSearch_id_examenes_almacenados"
              >
                <template v-slot:option="option">
                  {{ option.tipo_examen }} - {{ option.nombre }}<span v-if="puedeVerPreciosExamenes"> - Q{{ option.precio_normal }}</span>
                </template>
                <!-- Sin la x: se quitan solo con el bote de basura de la tabla. -->
                <template #selected-option-container="{ option }">
                  <span class="vs__selected">{{ option.nombre }}</span>
                </template>
              </v-select>
              <!-- Examenes seleccionados, en tabla (como los consumos) para que se vea claro que se eligio -->
              <b-table
                v-if="selectedExamenes.length > 0"
                small
                bordered
                class="mt-2"
                :items="selectedExamenes"
                :fields="camposExamenesSeleccionados"
              >
                <template #cell(precio_normal)="row">Q{{ row.item.precio_normal }}</template>
                <template #cell(acciones)="row">
                  <b-button size="sm" variant="danger" title="Quitar examen" @click="quitarExamenSeleccionado(row.item.id)"><i class="ri-delete-bin-line m-0"></i></b-button>
                </template>
              </b-table>
            </b-form-group>
          </b-col>
        </b-row>
      </b-form>
      <template #modal-footer="{}">

        <div class="ml-auto" v-if="puedeVerPreciosExamenes">
          <span class="mr-2">Exámenes registrados: Q{{ totalExamenesRealizados }}</span>
          <span class="mr-2">Total: Q{{ TotalAPagar2 }}</span>
        </div>

        <b-button variant="primary" @click="guardarExamenRealizado"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('modal_agregar')"
          >Cancelar</b-button
        >
      </template>
      <b-row>
      <b-col sm="12">
        <ExamenesPorOrden :items="item_examenes" :ver-precios="puedeVerPreciosExamenes" :puede-eliminar="puedeEliminarEstudio" :puede-revisar="[1, 9].includes(Number(currentUser.user_type))" @revisado="ver_examen_realizado(formExamen.id_expediente)" @ver-resultado="verResultado" @eliminar="eliminarExamenRealizado" />
      </b-col>
      </b-row>
    </b-modal>
    <b-modal id="reporteModal" :title-html="tpModal('Reporte de Cuenta Parcial')" size="lg">
      <div class="modal-body">
        <p v-if="Number(currentUser.user_type) !== 11">El detalle de todo lo consumido, cargo por cargo y con fecha y hora, se descarga en el Excel.</p>
        <p><strong><u>Total deuda preliminar:</u> Q{{ reporte.TotalDeuda }}</strong></p>
        <small class="text-muted">Incluye habitación, consumos, servicios, sala de operaciones y honorarios. El laboratorio se paga en su caja.</small>
      </div>
      <template #modal-footer>
        <!-- Internos (11): solo PDF. -->
        <b-button v-if="Number(currentUser.user_type) !== 11" variant="success" @click="descargarExcelCuentaParcial">Detalle en Excel</b-button>
        <b-button variant="primary" @click="generarPDF_CuentaParcial">Generar PDF</b-button>
        <b-button variant="secondary" @click="$bvModal.hide('reporteModal')">Cerrar</b-button>
      </template>
    </b-modal>
    <HistorialCuentaModal ref="historialCuenta" />
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Quirófano</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                    <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                </b-form>
              </div>
            </template>
            <template v-slot:headerAction>
          </template>
          <template v-slot:body>
            <datatable-heading
              :changePageSize="changePageSizes"
              :searchChange="searchChange"
              :from="from"
              :to="to"
              :total="total"
              :perPage="perPage"
            >
            </datatable-heading>
            <editar-ingreso-modal ref="editarIngreso" @guardado="$refs.vuetable.refresh()" />
            <elegir-registro-modal ref="elegirRegistro" />
            <solicitar-descuento-modal ref="solicitarDescuento" />
            <vuetable
              ref="vuetable"
              class="table-divided order-with-arrow"
              :api-url="apiBase"
              :query-params="makeQueryParams"
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fields"
              pagination-path
              @vuetable:pagination-data="onPaginationData"
            >
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <div class="button-container">
                  <b-button
                    @click="setData(props.rowData)
                    traslado(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Trasladar</b-button>

                  <b-button
                    @click="abrirModalCombinado('receta', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                    :disabled="!hasPermission([10])"
                  >Recetas</b-button>

                  <b-button
                    @click="abrirModalCombinado('servicio', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Servicios</b-button>

                  <b-button
                    @click="abrirModalCombinado('honorarios', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Honorarios</b-button>

                  <b-button
                    @click="showModal('modal-sala-operaciones'); obtenerIdCuenta(props.rowData.id); getDataSala(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="primary"
                  >Sala Operaciones</b-button>

                   <b-button
                    v-b-tooltip.top="'Agregar consumo'"
                    @click="mostrarModalConsumos(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                   >Consumos</b-button>

                   <b-button
                    v-b-tooltip.top="'Agregar consumo'"
                    @click="mostrarModalPaquetes(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="info"
                   >Agregar paquetes</b-button>

                   <b-button
                    @click="showModal('modal_agregar'); ver_examen_realizado(props.rowData.id); realizar_examen(props.rowData.id, props.rowData.nombres, props.rowData.apellidos, props.rowData.cui, props.rowData.telefono, props.rowData.nacimiento)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                   >Agregar Examen</b-button>

                   <b-button
                    @click="generarReporteCuentaParcial(props.rowData.id, props.rowData.nombres, props.rowData.apellidos)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                    :disabled="!hasPermission([9, 10])"
                   >Cuenta parcial</b-button>

                   <b-button
                    @click="generarHistorialCuentas(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                    :disabled="!hasPermission([9, 10, 11])"
                   >Historial Cuenta</b-button>

                   <b-button
                    v-if="[1, 3, 9, 10, 11].includes(currentUser.user_type)"
                    v-b-tooltip.top="'Corregir fecha/hora de ingreso'"
                    @click="$refs.editarIngreso.abrir(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="warning"
                  >Editar ingreso</b-button>
                  <b-button
                    v-if="[1, 3].includes(Number(currentUser.user_type))"
                    v-b-tooltip.top="'Solicitar descuento antes del egreso'"
                    @click="$refs.solicitarDescuento.abrir(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Solicitar descuento</b-button>

                  <b-button
                    @click="abrirModalCombinado('evolucion', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Evolución</b-button>

                  <b-button
                    @click="abrirModalCombinado('orden', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Órdenes médicas</b-button>

                  <b-button
                    @click="abrirModalCombinado('notas', props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Notas de enfermería</b-button>

                  <b-button
                      v-b-tooltip.top="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) ? 'Agregar nota de ingreso' : 'Modificar nota de ingreso'"
                      v-if="hasPermission([10])"
                      @click="setData(props.rowData); $bvModal.show('modal-4-nota')"
                      class="mb-2 mt-2 button-spacing"
                      size="sm"
                      :variant="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) ? 'primary' : 'warning'"
                      :disabled="!hasPermission([5])"
                  >
                      {{ ['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) ? 'Agregar nota de ingreso' : 'Modificar nota de ingreso' }}
                  </b-button>
                  <b-button
                      v-b-tooltip.top="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) ? 'Agregar nota de egreso' : 'Modificar nota de egreso'"
                      v-if="hasPermission([10])"
                      @click="setData(props.rowData); $bvModal.show('modal-5-nota')"
                      class="mb-2 mt-2 button-spacing"
                      size="sm"
                      :variant="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) ? 'primary' : 'warning'"
                      :disabled="!hasPermission([5])"
                  >
                      {{ ['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) ? 'Agregar nota de egreso' : 'Modificar nota de egreso' }}
                  </b-button>
                </div>
                <!-- Tipo de paciente-->
                <div slot="tipo_paciente" slot-scope="props">
                  <button
                    v-if="props.rowData.cuentas && props.rowData.cuentas.length && props.rowData.cuentas[0].tipo === 1"
                    class="btn btn-success"
                    disabled
                  >
                    PACIENTE HOSPITALIZADO
                  </button>

                  <button
                    v-else-if="props.rowData.cuentas && props.rowData.cuentas.length && props.rowData.cuentas[0].tipo === 2"
                    class="btn btn-warning"
                    disabled
                  >
                    PACIENTE DE EMERGENCIA
                  </button>

                  <button
                    v-else-if="props.rowData.cuentas && props.rowData.cuentas.length && props.rowData.cuentas[0].tipo === 3"
                    class="btn btn-dark"
                    disabled
                  >
                    PACIENTE DE QUIRÓFANO
                  </button>

                  <button
                    v-else-if="props.rowData.cuentas && props.rowData.cuentas.length && props.rowData.cuentas[0].tipo === 4"
                    class="btn btn-light"
                    disabled
                  >
                    PACIENTE AMBULATORIO
                  </button>
                </div>
              </template>
              <!-- Paginacion -->
            </vuetable>
            <vuetable-pagination-bootstrap
                ref="pagination"
                @vuetable-pagination:change-page="onChangePage"
              />
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { intervaloReferencia } from '../../../../Utils/referenciaLab'
import { xray } from '../../../../config/pluginInit'
import DatatableHeading from '../../../Tables/DatatableHeading'
import revisionConsumosMixin from '../../../../mixins/revisionConsumos'
import editarNotasMixin from '../../../../mixins/editarNotas'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import axios from 'axios'
import { apiUrl } from '../../../../config/constant'
import moment from 'moment'
import { imprimirReceta } from '../../../../Utils/receta'
import { mapGetters } from 'vuex'
import EditarIngresoModal from '../../../../components/EditarIngresoModal'
import SolicitarDescuentoModal from '../../../../components/SolicitarDescuentoModal'
import ElegirRegistroModal from '../../../../components/ElegirRegistroModal'
import JsPDF from 'jspdf'
import 'jspdf-autotable'
import { totalOxigeno } from '../../../../Utils/oxigeno'
import Multiselect from 'vue-multiselect'
import RevisarConsumos from '../../../../components/RevisarConsumos'
import ExamenesPorOrden from '../../../../components/ExamenesPorOrden'
import FechaRealizacionExamen from '../../../../components/FechaRealizacionExamen'
import { claseFilaDiaNoche } from '../../../../config/fechas'
import { camposRevision } from '../../../../config/revisionConsumo'
import { cargarDetalle, excelDetalle } from '../../../../Utils/detalleCuenta'
import HistorialCuentaModal from '../../../../components/HistorialCuentaModal'

export default {
  name: 'Quirofano',
  mixins: [revisionConsumosMixin, editarNotasMixin],
  components: {
    EditarIngresoModal,
    SolicitarDescuentoModal,
    ElegirRegistroModal,
    HistorialCuentaModal,
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading,
    Multiselect,
    'revisar-consumos': RevisarConsumos,
    ExamenesPorOrden,
    FechaRealizacionExamen
  },
  setup () {
    return { $v: useVuelidate() }
  },
  beforeMount () {
    this.searchingMedicamentos()
    this.getHabitaciones(0)
  },
  mounted () {
    xray.index()
    this.cargarPreciosServicios()
    this.getPersonal()
  },
  data () {
    return {
      TotalApagar: 0.0,
      idCuentaParcial: 0,
      idExpedienteDetalle: null,
      formMedicamento: {
        id: 0,
        cantidad: null,
        medicine: [],
        total: '',
        is_medicine: false,
        is_quirurgico: false,
        is_comun: false
      },
      paquetes: [],
      totalMedicamentos: 0.0,
      totalAnestesicos: 0.0,
      totalComun: 0.0,
      totalQuirurgico: 0.0,
      granTotalConsumos: 0.0,
      salas: [],
      loadingSala: false,
      editarSalaForm: {
        id: null,
        total_anterior: 0,
        categoria: null,
        oximetro: false,
        cauterio: false,
        monitor: false,
        horas: 2,
        minutos: 30,
        totalSugerido: 0,
        total_nuevo: 0,
        motivo: ''
      },
      guardandoEditarSala: false,
      pacienteActual: '',
      personalOptions: [],
      selectedPersonal: [],
      oxigenoHoras: 0,
      oxigenoMinutos: 0,
      oxigenoFraccion: 1,
      resultados: null,
      campos: [
        { key: 'campo', label: 'Campo' },
        { key: 'tipo_examen', label: 'Tipo de Examen' },
        { key: 'unidades', label: 'Unidades' },
        { key: 'resultado', label: 'Resultado' },
        { key: 'referencia', label: 'Intervalo de referencia', formatter: (v, k, item) => intervaloReferencia(item) },
        { key: 'alarma', label: 'Alarma' },
        { key: 'fecha_hora', label: 'Fecha/Hora' }
      ],
      tituloVer: '',
      consumosTemporales: [],
      totalServicios: '0.00',
      otro: { detalle: '', monto: null },
      paqueteSeleccionado: null,
      guardandoConsumos: false,
      insumosActuales: [],
      tipoInsumoActual: '0',
      from: 0,
      to: 0,
      total: 0,
      perPage: 25,
      perPageConsumos: 250,
      consumoTabIndex: 0,
      search: '',
      existencias_selected_med: null,
      max_cant: 0,
      selectedTrasOption: 1,
      selectedHab: null,
      habitaciones: [],
      motivoTrasladoEmergencia: '',
      optionsTraslado: [
        { text: 'Hospitalización', value: 1 },
        { text: 'Intensivos', value: 4 }
      ],
      form: {
        id: 0,
        name: '',
        state: 1,
        selectedOption: 'hospi',
        receta: null,
        evolucion: null,
        orden: null,
        nombres: '',
        id_receta: null,
        cantidad: null,
        selected_insumo: '0',
        notas: null,
        motivo: ' ',
        motivo_egreso: ' '
      },
      servicio: null,
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      alertVariant: '',
      apiBase: apiUrl + '/expedientes/listQuirofano',
      apiBaseReceta: '',
      apiBaseConsumo: '',
      apiBaseSala: '',
      apiBaseConsumoMedicamento: '',
      apiBaseConsumoAnestesicos: '',
      apiBaseConsumoQuirurgico: '',
      apiBaseConsumoComun: '',
      fields: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
        },
        {
          name: 'nombres',
          sortField: 'nombres',
          title: 'Nombre',
          dataClass: 'list-item-heading'
        },
        {
          name: 'apellidos',
          sortField: 'apellidos',
          title: 'Apellidos',
          dataClass: 'list-item-heading'
        },
        {
          name: 'expediente',
          sortField: 'expediente',
          title: 'Expediente',
          dataClass: 'list-item-heading'
        },
        {
          name: 'medico.nombre',
          sortField: 'medico.nombre',
          title: 'Médico tratante',
          dataClass: 'list-item-heading'
        },
        {
          name: 'habitacione.numero',
          title: 'Habitación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_ingreso_reciente',
          sortField: 'fecha_ingreso_reciente',
          title: 'Fecha de ingreso',
          dataClass: 'list-item-heading'
        },
        {
          name: 'hora_ingreso_reciente',
          sortField: 'hora_ingreso_reciente',
          title: 'Hora de ingreso',
          dataClass: 'list-item-heading',
          callback: (v) => (v ? moment(v, 'HH:mm:ss').format('h:mm A') : '')
        }
      ],
      fieldsReceta: [
        {
          name: 'contenido',
          sortField: 'contenido',
          title: 'Indicaciones',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Creado por',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora de creación',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumo: [
        {
          name: '__slot:acciones',
          title: 'Acciones',
          dataClass: 'text-center'
        },
        {
          name: 'servicio.descripcion',
          sortField: 'servicio.descripcion',
          title: 'Nombre del servicio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'subtotal',
          sortField: 'subtotal',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de consumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'personal',
          title: 'Personal de sala',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_hora',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'registrado_por',
          title: 'Registrado por',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsSala: [
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Descripcion',
          dataClass: 'list-item-heading'
        },
        {
          name: 'horas',
          sortField: 'horas',
          title: 'Tiempo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Total',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumo2: [
        {
          name: 'servicio.descripcion',
          sortField: 'servicio.descripcion',
          title: 'Nombre del servicio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de consumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'personal',
          title: 'Personal de sala',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_hora',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'registrado_por',
          title: 'Registrado por',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumo: [
        {
          name: '__slot:acciones',
          title: 'Acciones',
          dataClass: 'text-center'
        },
        {
          name: 'comune.nombre',
          sortField: 'comune.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'comune.presentacione.nombre',
          sortField: 'comune.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoQuirurgico: [
        {
          name: '__slot:acciones',
          title: 'Acciones',
          dataClass: 'text-center'
        },
        {
          name: 'quirurgico.nombre',
          sortField: 'quirurgico.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'quirurgico.presentacione.nombre',
          sortField: 'quirurgico.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoMedicamento: [
        {
          name: '__slot:acciones',
          title: 'Acciones',
          dataClass: 'text-center'
        },
        {
          name: 'medicamento.nombre',
          sortField: 'medicamento.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'medicamento.presentacione.nombre',
          sortField: 'medicamento.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumo2: [
        {
          name: 'comune.nombre',
          sortField: 'comune.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'comune.presentacione.nombre',
          sortField: 'comune.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoQuirurgico2: [
        {
          name: 'quirurgico.nombre',
          sortField: 'quirurgico.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'quirurgico.presentacione.nombre',
          sortField: 'quirurgico.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoMedicamento2: [
        {
          name: 'medicamento.nombre',
          sortField: 'medicamento.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'medicamento.presentacione.nombre',
          sortField: 'medicamento.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        ...camposRevision,
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      servicios: [],
      honorarioOk: '',
      avisoModal: '',
      expedienteConsumos: null,
      honorario: {
        medico: null,
        lugar: 'Quirófano',
        descripcion: '',
        total: null
      },
      idCuentaSeleccionada: null,
      medicos: [],
      apiBaseHonorarios: apiUrl + '/detalle_honorarios',
      honorarios: [],
      fieldsHonorarios: [
        { key: 'medico', label: 'Nombre del Médico' },
        { key: 'descripcion', label: 'Descripción' },
        { key: 'total', label: 'Total' },
        { key: 'createdAt', label: 'Fecha y Hora' },
        { key: 'created_by', label: 'Ingresado por' },
        { key: 'updated_by', label: 'Modificado por' },
        { key: 'acciones', label: 'Acciones' }
      ],
      pagination: {
        currentPage: 1,
        perPage: 10,
        total: 0
      },
      currentExpedienteId: null,
      salaOperaciones: {
        oximetro: false,
        cauterio: false,
        monitor: false,
        horas: 2,
        minutos: 30,
        categoria: null
      },
      preciosCategorias: {},
      preciosServicios: {},
      TotalAPagar: 0,
      tiempoBase: 150,
      tarifaHoraExtra: 0,
      Quirurgicos: [],
      formQui: {
        id_cuenta: 0,
        cantidad: 0,
        quirurgico: null,
        state: 1,
        movimiento: 'SALIDAQ'
      },
      medicamentos: [],
      formMe: {
        id_cuenta: 0,
        id_medicine: null,
        cantidad: null,
        medicamento: null,
        state: 1,
        precio_venta: 0,
        existencias_actuales: null,
        movimiento: 'SALIDAH'
      },
      Comunes: [],
      formCom: {
        id_cuenta: 0,
        cantidad: 0,
        comun: null,
        state: 1,
        movimiento: 'SALIDAQ'
      },
      /* AREA DE EXAMENES */
      camposResulado: [],
      item_examenes: [],
      examenes_almacenados: [],
      examenes_almacenadosBuscar: [],
      examenes_almacenadosCache: [],
      encargados: [],
      currentPageExa: 1,
      selectedExamenes: [],
      TotalAPagar2: 0,
      formExamen: {
        fecha_realizacion: '',
        id: 0,
        nombre: '',
        apellido: '',
        cui: 0,
        edad: 0,
        comision: '',
        total: 0,
        correo: '',
        whatsapp: '',
        numero_muestra: 0,
        existencia_actual: 0,
        referido: 'QUIROFANO',
        id_encargado: null,
        pagado: 0,
        por_pagar: 0,
        id_examenes_almacenados: null,
        NewExpediente: false,
        id_expediente: 0,
        examenExterior: false,
        nacimiento: null
      },
      selectedExamenAlmacenado: null,
      fromExamenes: 0,
      toExamenes: 0,
      totalExamenes: 0,
      perPageExamenes: 5,
      searchExamenes: '',
      fechaDesdeExamenes: null,
      fechaHastaExamenes: null,
      apiBaseExamenes: null,
      formResultado: {
        id: null,
        id_campo: '',
        id_tipo: '',
        resultado: null,
        alarma: ''
      },
      fieldsCampos: [
        { key: 'nombre', label: 'Nombre' },
        { key: 'unidades', label: 'Unidades' },
        { key: 'resultado', label: 'Resultado' }
      ],
      fieldsExamenes: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
        },
        {
          name: 'nombre',
          sortField: 'nombre',
          title: 'Nombre',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cui',
          sortField: 'cui',
          title: 'CUI',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Total a Pagar',
          dataClass: 'list-item-heading'
        },
        {
          name: 'whatsapp',
          sortField: 'whatsapp',
          title: 'Celular',
          dataClass: 'list-item-heading'
        },
        {
          name: 'numero_muestra',
          sortField: 'numero_muestra',
          title: 'Numero de Muestra',
          dataClass: 'list-item-heading'
        },
        {
          name: 'nombre_encargago',
          sortField: 'nombre_encargago',
          title: 'Nombre de Encargado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'pagado',
          sortField: 'pagado',
          title: 'Pagado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'por_pagar',
          sortField: 'por_pagar',
          title: 'Por Pagar',
          dataClass: 'list-item-heading'
        },
        {
          name: 'nombre_examen',
          sortField: 'nombre_examen',
          title: 'Examen Realizado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_hora',
          sortField: 'fecha_hora',
          title: 'Fecha y Hora',
          dataClass: 'list-item-heading'
        }
      ],
      /* AREA DE REPORTES */
      reporte: {
        UsoHabitaciones: '0.00',
        UsoIntensivo: '0.00',
        ConsumoTotal: '0.00',
        ConsumoComunTotal: '0.00',
        ConsumoMedicamentosTotal: '0.00',
        ConsumoQuirurgicosTotal: '0.00',
        ExamenesTotal: '0.00',
        ServicioSalaOperacionesTotal: '0.00',
        TotalDeuda: '0.00'
      },
      dataPDFsumario: null,
      nombrePaciente: null,
      nacimientoPaciente: null,
      fechaIngreso: null
    }
  },
  validations () {
    return {
      form: {
        name: { required },
        selected_insumo: { required }
      },
      formMe: {
        id_medicine: {
          required
        },
        cantidad: {
          required
        }
      },
      salaOperaciones: {
        minutos: {
          required
        },
        categoria: {
          required
        }
      }
    }
  },
  computed: {
    honorarioConDatos () {
      const h = this.honorario || {}
      return !!(h.medico || h.descripcion || h.total)
    },
    // Rubro de la pestaña de consumos activa, para filtrar la revisión de consumos.
    rubroConsumoActivo () { return ['medicamento', 'anestesico', 'quirurgico', 'comun'][this.consumoTabIndex] || 'medicamento' },
    puedeEliminarEstudio () {
      const tipo = this.currentUser?.user_type
      return tipo === 1 || tipo === 3
    },
    totalExamenesRealizados () {
      return this.item_examenes.reduce((acc, e) => acc + parseFloat(e.total || 0), 0).toFixed(2)
    },
    // Precios solo para roles 1-4 (gerencia/caja); el resto no ve ningún precio.
    puedeVerPrecios () {
      return [1, 2, 3, 4].includes(this.currentUser?.user_type)
    },
    puedeVerPreciosExamenes () {
      return [1, 3, 5, 7].includes(this.currentUser?.user_type)
    },
    camposMedicamento1 () { return this.sinColumnasPrecio(this.fieldsConsumoInsumoMedicamento) },
    camposQuirurgico1 () { return this.sinColumnasPrecio(this.fieldsConsumoInsumoQuirurgico) },
    camposComun1 () { return this.sinColumnasPrecio(this.fieldsConsumoInsumo) },
    camposExamenesSeleccionados () {
      const base = [{ key: 'tipo_examen', label: 'Categoría' }, { key: 'nombre', label: 'Examen' }]
      if (this.puedeVerPreciosExamenes) base.push({ key: 'precio_normal', label: 'Precio' })
      base.push({ key: 'acciones', label: '' })
      return base
    },
    // Columnas de la tabla "INSUMOS SELECCIONADOS". La columna de cantidad
    // sugerida solo aparece cuando los consumos vienen de un paquete.
    camposInsumosSeleccionados () {
      return this.paqueteSeleccionado
        ? ['nombre', 'cantidad_sugerida', 'cantidad', 'existencias', 'acciones']
        : ['nombre', 'cantidad', 'existencias', 'acciones']
    },
    isCirugiaMayorOMedia () {
      return this.salaOperaciones.categoria === 'Cirugia media' || this.salaOperaciones.categoria === 'Cirugia mayor'
    },
    // Los servicios id 9-14 son roles de personal (Circulante, Ayudantia,
    // Instrumentista); al elegirlos se pide el personal de sala involucrado.
    esServicioPersonal () {
      if (!this.servicio || this.servicio.id === null || this.servicio.id === undefined) return false
      const id = Number(this.servicio.id)
      return id >= 9 && id <= 14
    },
    esOxigenoHora () {
      const d = ((this.servicio && this.servicio.descripcion) || '').toLowerCase()
      return d.includes('oxig') && d.includes('hora')
    },
    esOxigenoCilindro () {
      const d = ((this.servicio && this.servicio.descripcion) || '').toLowerCase()
      return d.includes('oxig') && d.includes('cilindro')
    },
    ...mapGetters({
      currentUser: 'currentUser'
    })
  },

  watch: {
    'salaOperaciones.categoria': 'calcularTotalAPagar',
    'salaOperaciones.oximetro': 'calcularTotalAPagar',
    'salaOperaciones.monitor': 'calcularTotalAPagar',
    'salaOperaciones.cauterio': 'calcularTotalAPagar',
    'salaOperaciones.horas': 'calcularTotalAPagar',
    'salaOperaciones.minutos': 'calcularTotalAPagar',
    selectedExamenAlmacenado (newValue) {
      if (newValue) {
        this.formExamen.por_pagar = newValue.precio_normal
        this.formExamen.id_examenes_almacenados = newValue.id
        this.formExamen.total = newValue.precio_normal
      }
    },
    selectedExamenes (newValue) {
      if (newValue) {
        this.TotalAPagar2 = newValue.reduce((total, examen) => parseFloat(total) + parseFloat(examen.precio_normal), 0)
        this.formExamen.total = this.TotalAPagar2
        this.formExamen.id_examenes_almacenados = newValue.map(examen => examen.id)
        this.formExamen.por_pagar = this.TotalAPagar2
      } else {
        console.log('ERROR AL CARGAR EL TOTAL A PAGAR EN LA FUNCION WATCH')
      }
    }
  },
  methods: {
    getRowClass (rowData) {
      return claseFilaDiaNoche(rowData.createdAt)
    },
    /* True cuando el precio unitario es 0 (consumo aplicado como parte de un paquete). */
    esPrecioCero (value) {
      const precio = parseFloat(value)
      return !isNaN(precio) && precio === 0
    },
    agregarOtro () {
      const detalle = (this.otro.detalle || '').trim().toUpperCase()
      const monto = Math.round(parseFloat(this.otro.monto) * 100) / 100
      if (!detalle || !(monto > 0)) {
        this.alertErrorText = 'Escriba el detalle y un monto mayor a Q0.'
        this.alertCountDownError = 5
        return
      }
      this.consumosTemporales.push({ id: 'otro-' + Date.now(), tipo: '4', nombre: `OTROS: ${detalle} (Q${monto.toFixed(2)})`, descripcion: detalle, cantidad: 1, existencias: '—', precio_venta: monto, inventariado: 'NO INVENTARIADO' })
      this.otro = { detalle: '', monto: null }
    },
    async cargarInsumos (tipo) {
      if (tipo === '4') { this.insumosActuales = []; return }
      let endpoint = ''
      switch (tipo) {
        case '0': endpoint = '/medicamentos/list2'; break
        case '1': endpoint = '/quirurgico/list2'; break
        case '2': endpoint = '/comun/list2'; break
        case '3': endpoint = '/medicamentos/anestesicos'; break
      }

      try {
        const response = await axios.get(apiUrl + endpoint)
        this.insumosActuales = response.data.map(insumo => ({
          value: insumo.id,
          text: insumo.nombre + ' --- ' + ((insumo.presentacione && insumo.presentacione.nombre) || 'Sin presentación'),
          // Los NO INVENTARIADOS no llevan control de existencia: siempre 1.
          existencias_actuales: insumo.inventariado === 'NO INVENTARIADO' ? 1 : insumo.existencia_actual_quirofano,
          precio_venta: insumo.precio_venta,
          inventariado: insumo.inventariado
        }))
      } catch (error) {
        console.error('Error cargando insumos:', error)
      }
    },
    onSelectChange () {
      this.tipoInsumoActual = this.form.selected_insumo
      this.cargarInsumos(this.form.selected_insumo)
      this.formMe.id_medicine = null // Resetear selección
    },
    onSeleccionarInsumo (id) {
      if (!id) return
      const insumo = this.insumosActuales.find(i => i.value === id)
      if (!insumo) return

      // Verificar si ya existe (incluyendo tipo)
      const yaExiste = this.consumosTemporales.some(item =>
        item.id === id && item.tipo === this.tipoInsumoActual
      )

      if (yaExiste) {
        this.alertErrorText = 'Este insumo ya fue agregado.'
        this.alertCountDownError = 5
        return
      }

      // Agregar con tipo incluido
      if (insumo.existencias_actuales === 0 && insumo.inventariado === 'INVENTARIADO') {
        this.alertErrorText = 'El insumo no posee existencias'
        this.alertCountDownError = 5
        return
      }
      this.consumosTemporales.push({
        id,
        tipo: this.tipoInsumoActual,
        nombre: insumo.text,
        cantidad: 1,
        existencias: insumo.existencias_actuales,
        precio_venta: insumo.precio_venta,
        inventariado: insumo.inventariado
      })

      // Limpiar selección
      this.$nextTick(() => {
        this.formMe.id_medicine = null
      })
    },
    async onSave () {
      if (this.consumosTemporales.length === 0) {
        this.alertErrorText = 'Debe agregar al menos un insumo.'
        this.alertCountDownError = 5
        return
      }

      // Validación de cantidades. En un paquete NO se valida existencia: el
      // backend cobra el excedente y descuenta solo lo disponible.
      for (const consumo of this.consumosTemporales) {
        if (consumo.cantidad <= 0) {
          this.alertErrorText = `Cantidad inválida para "${consumo.nombre}".`
          this.alertCountDownError = 6
          return
        }
        const excedeExistencia = !this.paqueteSeleccionado &&
          consumo.cantidad > consumo.existencias && consumo.inventariado === 'INVENTARIADO'
        if (excedeExistencia) {
          this.alertErrorText = `No hay suficiente existencia de "${consumo.nombre}" (disponible: ${consumo.existencias}). Ajuste la cantidad.`
          this.alertCountDownError = 6
          return
        }
      }

      // Anti doble-click / doble guardado mientras se procesa (importante con
      // paquetes grandes que tardan varios segundos).
      if (this.guardandoConsumos) return
      this.guardandoConsumos = true
      try {
        // Si los consumos vienen de un paquete, se aplica como cargo único.
        if (this.paqueteSeleccionado) {
          await this.aplicarPaquete()
          return
        }
        // Un solo request: todos los consumos se guardan en una transaccion.
        await axios.post(apiUrl + '/detalle_consumos/batch', {
          form: {
            id_cuenta: this.idCuentaSeleccionada,
            movimiento: 'SALIDAQ',
            user: this.currentUser.user,
            consumos: this.consumosTemporales.map(c => ({
              tipo: c.tipo,
              id: c.id,
              cantidad: c.cantidad,
              precio_venta: c.precio_venta,
              inventariado: c.inventariado,
              nombre: c.nombre,
              descripcion: c.descripcion
            }))
          }
        })
        // Éxito
        this.alertVariant = 'success'
        this.alertText = 'Consumos registrados exitosamente!'
        this.showAlert()
        // Resetear y cerrar
        this.consumosTemporales = []
        // Queda abierto: se refrescan los consumos realizados y los totales.
        this.avisoModal = 'Consumos registrados exitosamente.'
        this.refrescarConsumos()
        if (this.expedienteConsumos) this.getConsumoMedicamentos(this.expedienteConsumos)
      } catch (error) {
        this.alertVariant = 'danger'
        this.alertText = 'Error al guardar consumos'
        this.showAlert()
        console.error('Error:', error)
      } finally {
        this.guardandoConsumos = false
      }
    },
    /* Aplica el paquete seleccionado como un cargo único a la cuenta.
       Envía las cantidades realmente consumidas; el backend cobra el paquete,
       descuenta existencias, cobra excedentes y genera la reposición. */
    async aplicarPaquete () {
      try {
        // Guardas: si el ref del modal no existe, no debe tirar y cancelar el guardado.
        if (this.$refs['modal-1-movimiento']) this.$refs['modal-1-movimiento'].hide()
        if (this.$refs['modal-1-movimiento2']) this.$refs['modal-1-movimiento2'].hide()
        const payload = {
          id_paquete: this.paqueteSeleccionado.id,
          id_cuenta: this.idCuentaSeleccionada,
          user: this.currentUser.user,
          consumos: this.consumosTemporales.map(c => ({
            tipo: c.tipo,
            id: c.id,
            cantidad: c.cantidad
          }))
        }
        await axios.post(apiUrl + '/paquetes/aplicarACuenta', { form: payload })
        this.alertVariant = 'success'
        this.alertText = 'El paquete ha sido aplicado a la cuenta exitosamente!'
        this.showAlert()
        this.consumosTemporales = []
        this.paqueteSeleccionado = null
      } catch (error) {
        this.alertVariant = 'danger'
        this.alertText =
          (error.response && error.response.data && error.response.data.msg) ||
          'Error al aplicar el paquete'
        this.showAlert()
        console.error('Error:', error)
      }
    },
    openModal2 () {
      this.tipoInsumoActual = '0'
      this.cargarInsumos('0')
    },
    limpiarExamenModal () {
      this.item_examenes = []
      this.selectedExamenes = []
    },
    limitarCantidad (item) {
      // Insumos INVENTARIADOS: no se permite capturar mas cantidad que la
      // existencia disponible; se recorta y se avisa, para no intentar cobrar de mas.
      if (item.inventariado !== 'INVENTARIADO') return
      const max = parseInt(item.existencias)
      const n = parseInt(item.cantidad)
      if (!isNaN(n) && !isNaN(max) && n > max) {
        item.cantidad = max
        this.alertErrorText = `Solo hay ${max} de "${item.nombre}" en existencia.`
        this.alertCountDownError = 5
      }
    },
    limpiarConsumosTemporales () {
      this.consumosTemporales = []
      this.otro = { detalle: '', monto: null }
      this.paqueteSeleccionado = null
    },
    eliminarDeLista (id) {
      this.consumosTemporales = this.consumosTemporales.filter(item => item.id !== id)
    },
    mostrarModalConsumos (idCuenta) {
      this.expedienteConsumos = idCuenta
      this.setPaciente(idCuenta)
      // Consumos manuales (no de paquete): limpiar cualquier marca de paquete.
      this.paqueteSeleccionado = null
      this.consumosTemporales = []
      if ([9, 10].includes(this.currentUser.user_type)) {
        this.showModal('modal-1-movimiento2')
      } else {
        this.showModal('modal-1-movimiento')
      }
      this.getConsumoMedicamentos(idCuenta)
      this.obtenerIdCuenta(idCuenta)
    },
    mostrarModalPaquetes (idCuenta) {
      this.showModal('modal-1-paquetes')
      this.getConsumoMedicamentos(idCuenta)
      this.obtenerIdCuenta(idCuenta)
    },
    hasPermission (blockedRoles = []) {
      return !blockedRoles.includes(this.currentUser.user_type)
    },
    changeCheck () {
      if (!this.isCirugiaMayorOMedia) {
        this.salaOperaciones.oximetro = false
        this.salaOperaciones.cauterio = false
        this.salaOperaciones.monitor = false
      } else if (this.isCirugiaMayorOMedia) {
        this.salaOperaciones.oximetro = true
        this.salaOperaciones.cauterio = true
        this.salaOperaciones.monitor = true
      }
    },
    openModal (modal, action) {
      switch (modal) {
        case 'save': {
          this.$v.$reset()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          this.existencias_selected_med = null
          this.formMe.precio_venta = 0
          this.formMe.existencias_actuales = null
          break
        }
      }
    },
    closeModal (action) {
      switch (action) {
        case 'paquete': {
          this.$refs['modal-1-paquetes'].hide()
          break
        }
        case 'assignMotivo': {
          this.estudioDeSueno = 0
          this.form.motivo = ''
          this.$refs['modal-4-nota'].hide()
          break
        }
        case 'assignMotivoEgreso': {
          this.estudioDeSueno = 0
          this.form.motivo_egreso = ''
          this.$refs['modal-5-nota'].hide()
          break
        }
        case 'traslado': {
          this.$v.$reset()
          this.$refs['modal-traslado'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          break
        }
        case 'add-receta': {
          this.$v.$reset()
          this.$refs['modal-add-receta'].hide()
          this.form.id = 0
          this.form.receta = null
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          break
        }
        case 'add-evolucion': {
          this.$v.$reset()
          this.$refs['modal-add-evolucion'].hide()
          this.form.id = 0
          this.form.evolucion = null
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          break
        }
        case 'add-orden': {
          this.$v.$reset()
          this.$refs['modal-add-orden'].hide()
          this.form.id = 0
          this.form.orden = null
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          break
        }
        case 'add-notas-enfermeria': {
          this.$v.$reset()
          this.$refs['modal-add-notas-enfermeria'].hide()
          this.form.id = 0
          this.form.notas = null
          this.form.name = ''
          this.form.state = 1
          this.form.selected_insumo = '0'
          break
        }
        case 'add-servicio': {
          this.$v.$reset()
          this.$refs['modal-add-servicio'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          this.form.cantidad = null
          this.servicio = null
          this.form.servicio = null
          this.form.selected_insumo = '0'
          this.selectedPersonal = []
          break
        }
        case 'add-honorarios': {
          this.$v.$reset()
          this.$refs['modal-add-honorarios'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'sala-operaciones': {
          this.$v.$reset()
          this.$refs['modal-sala-operaciones'].hide()
          this.salaOperaciones.oximetro = false
          this.salaOperaciones.cauterio = false
          this.salaOperaciones.monitor = false
          this.salaOperaciones.horas = null
          this.salaOperaciones.minutos = null
          this.salaOperaciones.categoria = null
          break
        }
        case 'save': {
          this.$v.$reset()
          this.$refs['modal-1-movimiento'].hide()
          this.formMe.id_cuenta = 0
          this.formMe.cantidad = 0
          this.formMe.medicamento = null
          this.formMe.movimiento = 'SALIDAQ'
          this.form.selected_insumo = '0'
          this.existencias_selected_med = null
          break
        }
        case 'save2': {
          this.$v.$reset()
          this.$refs['modal-1-movimiento2'].hide()
          this.formMe.id_cuenta = 0
          this.formMe.cantidad = 0
          this.formMe.medicamento = null
          this.formMe.movimiento = 'SALIDAQ'
          this.form.selected_insumo = '0'
          this.existencias_selected_med = null
          break
        }
        case 'SaveQuirurgico': {
          this.$v.$reset()
          this.$refs['modal-1-movimiento'].hide()
          this.formQui.id_cuenta = 0
          this.formQui.cantidad = 0
          this.formQui.quirurgico = null
          this.formQui.movimiento = 'SALIDAQ'
          this.existencias_selected_med = null
          break
        }
        case 'SaveComunes': {
          this.$v.$reset()
          this.$refs['modal-1-movimiento'].hide()
          this.formCom.id_cuenta = 0
          this.formCom.cantidad = 0
          this.formCom.quirurgico = null
          this.formCom.movimiento = 'SALIDAQ'
          this.existencias_selected_med = null
          break
        }
        case 'ver-consumo': {
          this.$v.$reset()
          this.$refs['modal-ver-consumo'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          this.form.id_receta = null
          this.form.selected_insumo = '0'
          break
        }
        case 'modal_agregar': {
          this.$v.$reset()
          this.$refs['modal_agregar'].hide()
          this.formExamen.id = 0
          this.formExamen.nombre = ''
          this.formExamen.cui = 0
          this.formExamen.edad = 0
          this.formExamen.comision = ''
          this.formExamen.total = 0
          this.formExamen.fecha_realizacion = ''
          this.formExamen.correo = ''
          this.formExamen.whatsapp = ''
          this.formExamen.numero_muestra = ''
          this.formExamen.referido = ''
          this.formExamen.id_encargago = null
          this.formExamen.pagado = 0
          this.formExamen.por_pagar = 0
          this.formExamen.id_examenes_almacenados = null
          this.formExamen.id_expediente = 0
          this.formExamen.examenExterior = false
          this.formExamen.nacimiento = null
          this.apiBaseExamenes = null
          this.item_examenes = []
          this.examenes_almacenados = []
          this.examenes_almacenadosBuscar = []
          this.examenes_almacenadosCache = []
          this.currentPageExa = 1
          this.selectedExamenes = []
          break
        }
      }
    },
    onValidate (action) {
      this.$v.$touch()
      if (this.$v.$error !== true) {
        if (action === 'save') {
          this.onSave()
        } else if (action === 'update') {
          this.onUpdate()
        }
      } else {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      }
    },
    async calcularTotalAPagar () {
      try {
        let total = 0
        if (this.salaOperaciones.categoria) {
          const response = await axios.get(apiUrl + `/Categorias_Sala_Operaciones/getSearch?search=${this.salaOperaciones.categoria}`)
          total += parseFloat(response.data[0].precio)
          this.tarifaHoraExtra = parseFloat(response.data[0].cobro_extra)
        }
        if (this.salaOperaciones.oximetro) total += parseFloat(this.preciosServicios['Oximetro']) || 0
        if (this.salaOperaciones.cauterio) total += parseFloat(this.preciosServicios['Cauterio']) || 0
        if (this.salaOperaciones.monitor) total += parseFloat(this.preciosServicios['Monitor']) || 0
        const horas = parseFloat(this.salaOperaciones.horas) || 0
        const minutos = parseFloat(this.salaOperaciones.minutos) || 0
        const tiempoTotalMinutos = (horas * 60) + minutos
        if (tiempoTotalMinutos > this.tiempoBase) {
          const tiempoExtra = tiempoTotalMinutos - this.tiempoBase
          const totalPagoExtra = parseFloat(tiempoExtra) * parseFloat(5.65)
          total += parseFloat(totalPagoExtra)
        }
        this.TotalAPagar = parseFloat(total).toFixed(2)
      } catch (error) {
        console.error('Error al calcular el total a pagar:', error)
        this.TotalAPagar = 0
      }
    },
    async cargarPreciosServicios () {
      try {
        const response = await axios.get(apiUrl + '/servicios/get')
        this.preciosServicios = response.data.reduce((acc, servicio) => {
          acc[servicio.descripcion] = servicio.precio
          return acc
        }, {})
      } catch (error) {
        console.error('Error al obtener precios de servicios:', error)
      }
    },
    calcularEdad (Fecha) {
      if (!Fecha) return ''
      const FECHA = moment(Fecha, 'DD-MM-YYYY').format('YYYY-MM-DD')
      const hoy = new Date()
      const nacimiento = new Date(FECHA)
      let edad = hoy.getFullYear() - nacimiento.getFullYear()
      const mesCumpleanos = nacimiento.getMonth()
      const diaCumpleanos = nacimiento.getDate()

      if (hoy.getMonth() < mesCumpleanos || (hoy.getMonth() === mesCumpleanos && hoy.getDate() < diaCumpleanos)) {
        edad--
      }
      return edad
    },
    async onSaveMedicamento  (consumo) {
      try {
        const payload = {
          id_cuenta: this.idCuentaSeleccionada,
          id_medicamento: consumo.id,
          cantidad: consumo.cantidad,
          precio_venta: consumo.precio_venta,
          movimiento: 'SALIDAQ',
          state: 1,
          existencias_actuales: consumo.existencias,
          user: this.currentUser.user
        }
        const currentUser = this.currentUser
        await axios.post(apiUrl + '/detalle_consumo_medicamentos/create', {
          form: payload,
          currentUser
        })
        this.form.selected_insumo = '0'
      } catch (error) {
        console.error('Error en onSaveMedicamento:', error)
        throw error
      }
    },
    async onSaveQuirurgico (consumo) {
      try {
        const payload = {
          id_cuenta: this.idCuentaSeleccionada,
          id_medicamento: consumo.id,
          cantidad: consumo.cantidad,
          precio_venta: consumo.precio_venta,
          movimiento: 'SALIDAQ',
          state: 1,
          existencias_actuales: consumo.existencias,
          user: this.currentUser.user,
          inventariado: consumo.inventariado
        }
        const currentUser = this.currentUser
        await axios.post(apiUrl + '/detalle_consumo_quirugicos/create', {
          form: payload,
          currentUser
        })
        this.form.selected_insumo = '0'
      } catch (error) {
        console.error('Error en onSaveQuirurgico:', error)
        throw error
      }
    },
    async onSaveComunes (consumo) {
      try {
        const payload = {
          id_cuenta: this.idCuentaSeleccionada,
          id_medicamento: consumo.id,
          cantidad: consumo.cantidad,
          precio_venta: consumo.precio_venta,
          movimiento: 'SALIDAQ',
          state: 1,
          existencias_actuales: consumo.existencias,
          user: this.currentUser.user,
          inventariado: consumo.inventariado
        }
        const currentUser = this.currentUser
        await axios.post(apiUrl + '/detalle_consumo_comun/create', {
          form: payload,
          currentUser
        })
        this.form.selected_insumo = '0'
      } catch (error) {
        console.error('Error en onSaveComunes:', error)
        throw error
      }
    },
    traslado (id) {
      this.$refs['modal-traslado'].show()
      this.form.id = id
    },
    saveTraslado () {
      const me = this
      axios.put(apiUrl + '/expedientes/changeStatus', {
        form: me.form })
        .then((response) => {
          me.alertVariant = 'primary'
          me.showAlert()
          me.alertText = 'Se ha trasladado el expediente exitosamente'
          me.$refs.vuetable.refresh()
          me.closeModal('traslado')
          me.form.id = 0
          me.form.selectedOption = 'hospi'
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    // Modales combinados (como Consumos): arriba se agrega y abajo se ve lo ya
    // registrado. Guardar no cierra el modal; solo Cerrar o la X.
    abrirModalCombinado (tipo, id) {
      this.setPaciente(id)
      this.avisoModal = ''
      const notas = {
        receta: ['modal-add-receta', 'getDataRecetas', 'Ver receta'],
        evolucion: ['modal-add-evolucion', 'getDataEvoluciones', 'Ver evolución del paciente'],
        orden: ['modal-add-orden', 'getDataOrdenes', 'Ver órdenes del paciente'],
        notas: ['modal-add-notas-enfermeria', 'getDataNotas', 'Ver notas de enfermería del paciente']
      }
      if (notas[tipo]) {
        const [modal, cargar, titulo] = notas[tipo]
        this.tituloVer = titulo
        this.form.id_receta = id
        this[cargar](id)
        this.$refs[modal].show()
      } else if (tipo === 'servicio') {
        this.getDataConsumos(id)
        this.form.id_consumo = id
        this.addServicio(id)
      } else if (tipo === 'honorarios') {
        this.pagination.currentPage = 1
        this.obtenerIdCuenta(id)
        this.getDataHonorarios(id)
        this.showModal('modal-add-honorarios')
      }
    },

    saveReceta () {
      const me = this
      if (me.form.receta !== null) {
        axios.post(apiUrl + '/recetas/create', {
          form: me.form, user: me.currentUser.user })
          .then((response) => {
            me.alertVariant = 'primary'
            me.showAlert()
            me.alertText = 'Se ha creado la receta exitosamente'
            me.$refs.vuetable.refresh()
            // Queda abierto: se limpia el campo y se refresca la lista de abajo.
            me.form.receta = null
            me.avisoModal = 'Guardado correctamente.'
            if (me.$refs.vuetableRecetas) me.$refs.vuetableRecetas.refresh()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('Error!', error)
          })
      }
    },
    saveEvolucion () {
      const me = this
      if (me.notaEditando) return me.guardarEdicionNota()
      if (me.form.evolucion !== null) {
        axios.post(apiUrl + '/evoluciones/create', {
          form: me.form, user: me.currentUser.user })
          .then((response) => {
            me.alertVariant = 'primary'
            me.showAlert()
            me.alertText = 'Se ha creado la nota de evolución exitosamente'
            me.$refs.vuetable.refresh()
            // Queda abierto: se limpia el campo y se refresca la lista de abajo.
            me.form.evolucion = null
            me.avisoModal = 'Guardado correctamente.'
            if (me.$refs.vuetableRecetas) me.$refs.vuetableRecetas.refresh()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('Error!', error)
          })
      }
    },
    saveOrden () {
      const me = this
      if (me.notaEditando) return me.guardarEdicionNota()
      if (me.form.orden !== null) {
        axios.post(apiUrl + '/ordenes/create', {
          form: me.form, user: me.currentUser.user })
          .then((response) => {
            me.alertVariant = 'primary'
            me.showAlert()
            me.alertText = 'Se ha creado la orden médica exitosamente'
            me.$refs.vuetable.refresh()
            // Queda abierto: se limpia el campo y se refresca la lista de abajo.
            me.form.orden = null
            me.avisoModal = 'Guardado correctamente.'
            if (me.$refs.vuetableRecetas) me.$refs.vuetableRecetas.refresh()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('Error!', error)
          })
      }
    },
    saveNotas () {
      const me = this
      if (me.form.notas !== null) {
        axios.post(apiUrl + '/notas/create', {
          form: me.form, user: me.currentUser.user })
          .then((response) => {
            me.alertVariant = 'primary'
            me.showAlert()
            me.alertText = 'Se ha creado la nota de enfermería exitosamente'
            me.$refs.vuetable.refresh()
            // Queda abierto: se limpia el campo y se refresca la lista de abajo.
            me.form.notas = null
            me.avisoModal = 'Guardado correctamente.'
            if (me.$refs.vuetableRecetas) me.$refs.vuetableRecetas.refresh()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('Error!', error)
          })
      }
    },
    addServicio (id) {
      this.setPaciente(id)
      this.$refs['modal-add-servicio'].show()
      this.form.id = id
    },
    saveServicio () {
      const me = this
      if (me.esOxigenoHora) me.form.cantidad = (parseInt(me.oxigenoHoras) || 0) + (parseInt(me.oxigenoMinutos) || 0) / 60
      else if (me.esOxigenoCilindro) me.form.cantidad = me.oxigenoFraccion
      if (me.servicio.id !== null && me.form.cantidad !== null) {
        me.form.servicio = me.servicio
        me.form.descripcion = 'Añadido en quirófano'
        axios.post(apiUrl + '/consumos/create', {
          form: me.form })
          .then(async (response) => {
            // Si el servicio es de personal (9-14) y se eligio personal de sala,
            // se guarda quien ayudo como registro aislado personal<->servicio
            // (no se liga al consumo ni a la cuenta).
            if (me.esServicioPersonal && me.selectedPersonal.length > 0) {
              try {
                await axios.post(apiUrl + '/detalle_personal/createForServicio', {
                  id_servicio: me.servicio.id,
                  personal: me.selectedPersonal,
                  user: me.currentUser.user
                })
              } catch (errPersonal) {
                console.error('Error guardando personal de sala:', errPersonal)
              }
            }
            me.alertVariant = 'primary'
            me.showAlert()
            me.alertText = 'Se ha creado el consumo de un servicio exitosamente'
            me.$refs.vuetable.refresh()
            // Queda abierto: se limpia el formulario y se refresca la lista de abajo.
            me.form.cantidad = null
            me.servicio = null
            me.form.servicio = null
            me.avisoModal = 'Servicio agregado correctamente.'
            if (me.$refs.vuetableConsumos) me.$refs.vuetableConsumos.refresh()
            me.selectedPersonal = []
            me.oxigenoHoras = 0
            me.oxigenoMinutos = 0
            me.oxigenoFraccion = 1
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('Error!', error)
          })
      } else {
        me.alertVariant = 'danger'
        me.showAlertError()
        me.alertErrorText = 'Por favor llene los campos solicitados'
      }
    },
    addhonorarios (id) {
      this.obtenerIdCuenta(id)// Obtener id_cuenta ANTES de mostrar el modal
      this.$refs['modal-add-honorarios'].show()
    },
    agregarHonorario () {
      const me = this
      me.honorarioOk = ''
      if (!me.honorario.medico || !me.honorario.total) {
        me.alertErrorText = 'Seleccione el médico e ingrese el total del honorario'
        me.showAlertError()
        return
      }
      // El modal se queda abierto para poder agregar otro honorario.
      axios.post(apiUrl + '/detalle_honorarios/created', {
        id_medico: me.honorario.medico.id,
        id_cuenta: me.idCuentaSeleccionada,
        descripcion: me.honorario.descripcion,
        total: me.honorario.total,
        lugar: 'Quirófano',
        user: me.currentUser.user
      })
        .then(() => {
          me.honorarioOk = `Honorario de ${me.honorario.medico.nombre} por Q${parseFloat(me.honorario.total).toFixed(2)} agregado. Puede agregar otro.`
          me.honorario = { medico: null, descripcion: '', total: null }
          me.getDataHonorarios(me.currentExpedienteId)
        })
        .catch((error) => {
          console.error(error)
          me.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'Error al agregar honorarios'
          me.showAlertError()
        })
    },
    limpiarHonorario () {
      this.honorario = { medico: null, descripcion: '', total: null }
      this.honorarioOk = ''
      this.honorarios = []
      this.pagination.total = 0
    },
    addSalaOperaciones () {
      let totalHoras = this.salaOperaciones.horas
      let totalMinutos = this.salaOperaciones.minutos

      totalHoras = totalHoras * 60

      let totalTiempo = totalHoras + totalMinutos

      if (totalTiempo >= 150) {
        try {
          axios.post(apiUrl + '/salaOperaciones/created', {
            oximetro: this.salaOperaciones.oximetro,
            cauterio: this.salaOperaciones.cauterio,
            monitor: this.salaOperaciones.monitor,
            horas: this.salaOperaciones.horas,
            minutos: this.salaOperaciones.minutos,
            categoria: this.salaOperaciones.categoria,
            id_cuenta: this.idCuentaSeleccionada,
            personal: this.selectedPersonal,
            user: this.currentUser
          })
          this.$refs['modal-sala-operaciones'].hide()
          this.salaOperaciones = {
            oximetro: false,
            cauterio: false,
            monitor: false,
            horas: null,
            minutos: null,
            categoria: null
          }
          this.selectedPersonal = []
        } catch (error) {
          console.error(error)
          this.alertErrorText = 'Error al agregar honorarios'
          this.showAlertError()
        }
      } else {
        this.alertErrorText = 'Debe ingresar el tiempo que se utilizo la sala.'
        this.showAlertError()
      }
    },
    showModal (modalId) {
      this.$bvModal.show(modalId)
    },
    /* Guardar */
    onUpdate () {
      const me = this
      axios.put(apiUrl + '/expedientes/update', {
        form: me.form, user: me.currentUser.user })
        .then((response) => {
          me.alertVariant = 'primary'
          me.showAlert()
          me.alertText = 'Se ha actualizado el expediente ' + me.form.nombre + ' exitosamente'
          me.$refs.vuetable.refresh()
          me.closeModal('update')
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    makeQueryParams (sortOrder, currentPage, perPage) {
      return sortOrder[0]
        ? {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage,
          search: this.search
        }
        : {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage,
          search: this.search
        }
    },
    changePageSizes (perPage) {
      this.perPage = perPage
      this.$refs.vuetable.refresh()
    },
    searchChange (val) {
      this.search = val.toLowerCase()
      this.$refs.vuetable.refresh()
    },
    onPaginationData (paginationData) {
      this.from = paginationData.from
      this.to = paginationData.to
      this.total = paginationData.total
      this.lastPage = paginationData.last_page
      this.items = paginationData.data.map(item => {
        item.nacimiento = moment(item.nacimiento).format('DD/MM/YYYY')
        item.edad = this.calcularEdad(item.nacimiento)
        item.fecha_ingreso_reciente = moment(item.fecha_ingreso_reciente).format('DD/MM/YYYY')
        return {
          nacimiento: item.nacimiento,
          edad: item.edad
        }
      })
      this.$refs.pagination.setPaginationData(paginationData)
    },
    onChangePage (page) {
      this.$refs.vuetable.changePage(page)
    },
    showAlert () {
      this.alertCountDown = this.alertSecs
    },
    showAlertError () {
      this.alertCountDownError = this.alertSecs
    },
    makeQueryParamsReceta (sortOrder, currentPage, perPage) {
      return sortOrder[0]
        ? {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage
        }
        : {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage
        }
    },
    onPaginationDataReceta (paginationData) {
      this.fromP = paginationData.from
      this.toP = paginationData.to
      this.totalP = paginationData.total
      this.lastPageP = paginationData.last_page
      this.items = paginationData.data.map(item => {
        item.createdAt = moment(item.createdAt).utcOffset(-360).format('DD/MM/YYYY HH:mm:ss')
        item.updatedAt = moment(item.updatedAt).utcOffset(-360).format('DD/MM/YYYY HH:mm:ss')
        return {
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }
      })
      this.$refs.paginationReceta.setPaginationData(paginationData)
    },
    onChangePageReceta (page) {
      this.$refs.vuetableRecetas.changePage(page)
    },
    getDataRecetas (id) {
      this.form.id = id
      this.apiBaseReceta = apiUrl + `/recetas/getId?id=${id}&actual=1`
    },
    getDataEvoluciones (id) {
      this.form.id = id
      this.apiBaseReceta = apiUrl + `/evoluciones/getId?id=${id}&actual=1`
    },
    getDataOrdenes (id) {
      this.form.id = id
      this.apiBaseReceta = apiUrl + `/ordenes/getId?id=${id}&actual=1`
    },
    getDataNotas (id) {
      this.form.id = id
      this.apiBaseReceta = apiUrl + `/notas/getId?id=${id}&actual=1`
    },
    onSearchServicios (search, loading) {
      if (search.length) {
        this.searchingServicios(search, loading)
      }
    },
    searchingServicios (search, loading) {
      axios.get(apiUrl + '/servicios/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.servicios = response.data
      })
    },
    searchingMedicos (search, loading) {
      axios.get(apiUrl + '/medicos/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.medicos = response.data
      })
    },
    onSearchMedicos (search, loading) {
      if (search.length) {
        this.searchingMedicos(search, loading)
      }
    },
    makeQueryParamsConsumo (sortOrder, currentPage, perPage) {
      return sortOrder[0]
        ? {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage
        }
        : {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage
        }
    },
    onPaginationDataConsumo (paginationData) {
      if (paginationData.total_servicios !== undefined) this.totalServicios = paginationData.total_servicios
      this.fromP = paginationData.from
      this.toP = paginationData.to
      this.totalP = paginationData.total
      this.lastPageP = paginationData.last_page
      // Los paginadores de las pestañas de consumos comparten el mismo ref
      // (array): se actualizan todos de forma segura.
      const _pc = this.$refs.paginationConsumo
      if (Array.isArray(_pc)) {
        _pc.forEach(x => { if (x && x.setPaginationData) x.setPaginationData(paginationData) })
      } else if (_pc && _pc.setPaginationData) {
        _pc.setPaginationData(paginationData)
      }
    },
    onChangePageConsumo (page) {
      this.$refs.vuetableConsumos.changePage(page)
      this.$refs.vuetableConsumoInsumos.changePage(page)
      this.$refs.vuetableConsumoQuirurgicos.changePage(page)
      this.$refs.vuetableConsumoComunes.changePage(page)
    },
    getDataConsumos (id) {
      this.form.id = id
      this.apiBaseConsumo = apiUrl + `/consumos/getId?id=${id}`
    },
    getDataSala (id) {
      let idEnviar = null

      id.cuentas.forEach(cuenta => {
        if (cuenta.estado === 1) {
          idEnviar = cuenta.id
        }
      })

      if (!idEnviar) return

      this.loadingSala = true

      axios.get(`${apiUrl}/salaOperaciones/getId/${idEnviar}`)
        .then(response => {
          this.salas = response.data
          console.log(this.salas)
        })
        .catch(error => {
          console.error('Error cargando sala de operaciones', error)
          this.salas = []
        })
        .finally(() => {
          this.loadingSala = false
        })
    },
    makeQueryParamsConsumoInsumo (sortOrder, currentPage, perPage) {
      // Consumos por cuenta: se traen hasta perPageConsumos en una página, en orden
      // de ingreso. Evita la paginación server-side (refs compartidos) que fallaba.
      // ponytail: si una cuenta supera perPageConsumos, esas filas se ocultan (paginador roto).
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'id',
        order: sortOrder[0] ? sortOrder[0].direction : 'asc',
        page: currentPage,
        limit: this.perPageConsumos
      }
    },
    onPaginationDataHonorarios (paginationData) {
      this.honorarios = paginationData.data.map(item => {
        item.total = parseFloat(item.total).toFixed(2)
        item.createdAt = moment(item.createdAt).utcOffset(-360).format(`DD/MM/YYYY h:mm A`)
        return {
          id: item.id,
          medico: item.medico.nombre,
          descripcion: item.descripcion,
          total: item.total,
          createdAt: item.createdAt,
          created_by: item.created_by || item.updated_by,
          updated_by: item.updated_by || ''
        }
      })
      this.pagination.total = paginationData.total
      this.pagination.currentPage = Math.floor((paginationData.from - 1) / this.pagination.perPage) + 1
    },
    onChangePageHonorario (page) {
      this.pagination.currentPage = page
      this.getDataHonorarios(this.currentExpedienteId)
    },
    abrirEditarSala (item) {
      const nombreCat = { 1: 'Cirugia menor', 2: 'Cirugia media', 3: 'Cirugia mayor', 4: 'Parto', 5: 'Legrado' }[item.id_categoria] || null
      let horas = 2
      let minutos = 30
      if (item.horas && String(item.horas).includes(':')) {
        const partes = String(item.horas).split(':')
        horas = parseInt(partes[0]) || 2
        minutos = parseInt(partes[1]) || 0
      }
      const totalActual = parseFloat(item.total) || 0
      this.editarSalaForm = {
        id: item.id,
        total_anterior: totalActual,
        categoria: nombreCat,
        oximetro: !!item.oximetro,
        cauterio: !!item.cauterio,
        monitor: !!item.monitor,
        horas: horas,
        minutos: minutos,
        totalSugerido: totalActual,
        total_nuevo: totalActual,
        motivo: ''
      }
      this.$bvModal.show('modal-editar-sala')
      this.calcularTotalEditar()
    },
    async calcularTotalEditar () {
      try {
        const f = this.editarSalaForm
        let total = 0
        if (f.categoria) {
          const response = await axios.get(apiUrl + `/Categorias_Sala_Operaciones/getSearch?search=${f.categoria}`)
          const precio = parseFloat(response.data[0].precio)
          const cobroExtra = parseFloat(response.data[0].cobro_extra)
          const hora = parseFloat(f.horas) || 0
          const minuto = parseFloat(f.minutos) || 0
          if (hora === 2 && minuto > 30) total = precio + cobroExtra
          else if (hora > 2) total = precio + ((hora - 2) * cobroExtra)
          else total = precio
        }
        if (f.oximetro) total += parseFloat(this.preciosServicios['Oximetro']) || 0
        if (f.cauterio) total += parseFloat(this.preciosServicios['Cauterio']) || 0
        if (f.monitor) total += parseFloat(this.preciosServicios['Monitor']) || 0
        this.editarSalaForm.totalSugerido = parseFloat(total).toFixed(2)
        this.editarSalaForm.total_nuevo = parseFloat(total).toFixed(2)
      } catch (error) {
        console.error('Error al calcular el total de edición:', error)
      }
    },
    async recargarSalas () {
      if (!this.idCuentaSeleccionada) return
      try {
        const response = await axios.get(`${apiUrl}/salaOperaciones/getId/${this.idCuentaSeleccionada}`)
        this.salas = response.data
      } catch (error) {
        console.error('Error recargando sala de operaciones', error)
      }
    },
    async eliminarSala (item) {
      const confirmado = await this.$bvModal.msgBoxConfirm(
        `¿Eliminar por completo esta sala de operaciones (Q${item.total})? Se restará de la cuenta y quedará registrado en Gerencia. Úsalo si se asignó al paciente equivocado.`,
        { title: 'Eliminar sala de operaciones', okVariant: 'danger', okTitle: 'Eliminar', cancelTitle: 'Cancelar', centered: true }
      )
      if (!confirmado) return
      try {
        await axios.put(apiUrl + '/salaOperaciones/eliminar', {
          id: item.id,
          motivo: 'Sala eliminada (corrección / paciente equivocado)',
          user: this.currentUser.user,
          user_type: this.currentUser.user_type
        })
        await this.recargarSalas()
        this.alertVariant = 'success'
        this.alertText = 'Sala de operaciones eliminada'
        this.showAlert()
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) ||
          'Ha ocurrido un error al eliminar la sala de operaciones'
        this.showAlertError()
      }
    },
    async guardarEditarSala () {
      const f = this.editarSalaForm
      const nuevo = parseFloat(f.total_nuevo)
      if (!f.categoria) {
        this.alertErrorText = 'Seleccioná una categoría de sala'
        this.showAlertError()
        return
      }
      if (isNaN(nuevo) || nuevo < 0) {
        this.alertErrorText = 'Ingresá un total válido'
        this.showAlertError()
        return
      }
      this.guardandoEditarSala = true
      try {
        await axios.put(apiUrl + '/salaOperaciones/editarTotal', {
          id: f.id,
          categoria: f.categoria,
          horas: f.horas,
          minutos: f.minutos,
          oximetro: f.oximetro,
          cauterio: f.cauterio,
          monitor: f.monitor,
          total_nuevo: nuevo,
          motivo: f.motivo,
          user: this.currentUser.user,
          user_type: this.currentUser.user_type
        })
        this.$bvModal.hide('modal-editar-sala')
        await this.recargarSalas()
        this.alertVariant = 'success'
        this.alertText = 'Sala de operaciones actualizada'
        this.showAlert()
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) ||
          'Ha ocurrido un error al editar la sala de operaciones'
        this.showAlertError()
      } finally {
        this.guardandoEditarSala = false
      }
    },
    async obtenerIdCuenta (idExpediente) {
      this.setPaciente(idExpediente)
      try {
        const response = await axios.get(apiUrl + `/cuentas/getSearch?search=${idExpediente}`)
        if (response.data && response.data.id) {
          this.idCuentaSeleccionada = response.data.id
        } else {
          console.error('En AddHonorarios No se encontró ninguna cuenta para el expediente:', idExpediente)
          this.alertErrorText = 'No se encontró ninguna cuenta para este paciente'
          this.showAlertError()
        }
      } catch (error) {
        console.error('Error al obtener la cuenta:', error)
      }
    },
    async getDataHonorarios (idExpediente) {
      this.setPaciente(idExpediente)
      try {
        this.currentExpedienteId = idExpediente
        const response = await axios.get(apiUrl + `/cuentas/getSearch?search=${idExpediente}`)
        if (response.data && response.data.id) {
          const idcuenta = response.data.id
          const response2 = await axios.get(apiUrl + `/detalle_honorarios/getSearch?search=${idcuenta}&page=${this.pagination.currentPage}&limit=${this.pagination.perPage}`)
          this.onPaginationDataHonorarios(response2.data)
        } else {
          console.error('En Ver Honorarios No se encontró ninguna cuenta para el expediente:', idExpediente)
          this.alertErrorText = 'No se encontró ninguna cuenta para este paciente'
          this.showAlertError()
        }
      } catch (error) {
        console.error('Error al obtener los honorarios:', error)
      }
    },

    searchingMedicamentos (search, loading) {
      axios.get(apiUrl + '/medicamentos/list2')
        .then((response) => {
          this.medicamentos = response.data.map(medicamento => ({
            value: medicamento.id,
            text: medicamento.nombre,
            existencias_actuales: medicamento.existencia_actual,
            precio_venta: medicamento.precio_venta
          }))
        })
    },
    searchingQuirurgico (search, loading) {
      axios.get(apiUrl + '/quirurgico/list2'
      ).then((response) => {
        this.medicamentos = response.data.map(medicamento => ({
          value: medicamento.id,
          text: medicamento.nombre,
          existencias_actuales: medicamento.existencia_actual,
          precio_venta: medicamento.precio_venta
        }))
      })
    },
    searchingComunes (search, loading) {
      axios.get(apiUrl + '/comun/list2'
      ).then((response) => {
        this.medicamentos = response.data.map(medicamento => ({
          value: medicamento.id,
          text: medicamento.nombre,
          existencias_actuales: medicamento.existencia_actual,
          precio_venta: medicamento.precio_venta
        }))
      })
    },
    onChangeMedicamento () {
      let medicine_ = this.medicamentos.find(med => med.value === this.formMe.id_medicine)
      this.max_cant = medicine_.existencias_actuales
      this.existencias_selected_med = medicine_.existencias_actuales + ' unidades en existencia.'
      this.formMe.precio_venta = medicine_.precio_venta
      this.formMe.existencias_actuales = medicine_.existencias_actuales
    },
    // Eliminar un consumo ya registrado (solo roles 1 y 3). Repone inventario en el
    // backend y recalcula los totales mostrados. area: 1=medicamento/anestesico, 2=comun, 3=quirurgico.
    async eliminarServicioRealizado (rowData) {
      const nombre = (rowData.servicio && rowData.servicio.descripcion) || 'este servicio'
      const confirmado = await this.$bvModal.msgBoxConfirm(`¿Eliminar el servicio "${nombre}"? Ya no se cobrará en la cuenta.`, {
        title: 'Confirmar eliminación', okVariant: 'danger', okTitle: 'Eliminar', cancelTitle: 'Cancelar'
      })
      if (!confirmado) return
      try {
        await axios.put(apiUrl + '/consumos/deactivateControl', { delete: { id: rowData.id, responsable: this.currentUser.user } })
        this.$refs.vuetableConsumos.refresh()
      } catch (error) {
        this.alertErrorText = error.response?.data?.msg || 'No se pudo eliminar el servicio'
        this.showAlertError()
      }
    },
    imprimirReceta,
    async eliminarConsumoRealizado (rowData, area) {
      const nombre = rowData.medicamento?.nombre || rowData.quirurgico?.nombre || rowData.comune?.nombre || 'este insumo'
      // La fila de un paquete se elimina con todos los consumos de esa aplicacion.
      const esPaquete = rowData.id_paquete && !rowData.id_quirurgico
      // Renglon agrupado (varios registros sin revisar): se elige cual eliminar.
      let registro = { id: rowData.id, cantidad: rowData.cantidad_ultimo ?? rowData.cantidad }
      if (!esPaquete && rowData.registros > 1 && rowData.detalle) {
        registro = await this.$refs.elegirRegistro.elegir(nombre, rowData.detalle)
        if (!registro) return
      } else {
        const confirmado = await this.$bvModal.msgBoxConfirm(
          esPaquete
            ? `¿Eliminar "${rowData.descripcion || 'el paquete'}"? Se eliminarán también todos los consumos que generó este paquete (solo los de esta aplicación) y se repondrán al inventario.`
            : `¿Eliminar el consumo "${nombre}"? Se repondrá al inventario.`,
          { title: 'Confirmar eliminación', okVariant: 'danger', okTitle: 'Eliminar', cancelTitle: 'Cancelar' }
        )
        if (!confirmado) return
      }
      const endpoints = {
        1: '/detalle_consumo_medicamentos/deactivate',
        2: '/detalle_consumo_comun/deactivate',
        3: '/detalle_consumo_quirurgicos/deactivate'
      }
      const fkPorArea = {
        1: { medicamento_id: rowData.medicamento ? rowData.medicamento.id : rowData.id_medicamento },
        2: { comune_id: rowData.comune ? rowData.comune.id : rowData.id_comun },
        3: { quirurgico_id: rowData.quirurgico ? rowData.quirurgico.id : rowData.id_quirurgico }
      }
      try {
        await axios.put(apiUrl + endpoints[area], {
          delete: {
            id: registro.id,
            cantidad: registro.cantidad,
            responsable: this.currentUser.user,
            ...fkPorArea[area]
          }
        })
        this.refrescarConsumos()
      } catch (error) {
        this.alertErrorText = error.response?.data?.msg || 'No se pudo eliminar el consumo'
        this.showAlertError()
      }
    },
    sinColumnasPrecio (campos) {
      return this.puedeVerPrecios ? campos : campos.filter(c => !['__slot:precio_venta', 'total'].includes(c.name))
    },
    // Título del modal con el nombre del paciente en negrita (texto escapado: se usa con title-html).
    tpModal (base) {
      const e = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
      return this.pacienteActual ? `${e(base)} - <strong>${e(this.pacienteActual)}</strong>` : e(base)
    },
    nombreDe (o) {
      return `${(o && o.nombres) || ''} ${(o && o.apellidos) || ''}`.trim()
    },
    setPaciente (id) {
      const filas = (this.$refs.vuetable && this.$refs.vuetable.tableData) || []
      const p = filas.find(r => r.id === id)
      if (p) this.pacienteActual = this.nombreDe(p)
    },
    // Solo agrega: los exámenes se quitan únicamente con el bote de basura
    // (Backspace o clic en el seleccionado no los borran).
    agregarExamenesSeleccionados (lista) {
      const nuevos = (lista || []).filter(e => !this.selectedExamenes.some(s => s.id === e.id))
      if (nuevos.length) this.selectedExamenes = [...this.selectedExamenes, ...nuevos]
    },
    quitarExamenSeleccionado (id) {
      this.selectedExamenes = this.selectedExamenes.filter(e => e.id !== id)
    },
    refrescarConsumos () {
      const refs = ['vuetableConsumoInsumos', 'vuetableConsumoInsumosAnestesicos', 'vuetableConsumoQuirurgicos', 'vuetableConsumoComunes']
      refs.forEach(r => { try { if (this.$refs[r]) this.$refs[r].refresh() } catch (e) {} })
      this.recalcularTotalesConsumos()
    },
    async recalcularTotalesConsumos () {
      if (!this.idCuentaSeleccionada) return
      const r = await axios.get(apiUrl + `/cuentas/getTotales/Quirofano?id=${this.idCuentaSeleccionada}`)
      this.totalMedicamentos = r.data.totalMedicamentos.toFixed(2)
      this.totalComun = r.data.totalComun.toFixed(2)
      this.totalQuirurgico = r.data.totalQuirurgico.toFixed(2)
      this.totalAnestesicos = r.data.totalAnestesicos.toFixed(2)
      this.granTotalConsumos = (parseFloat(this.totalMedicamentos) + parseFloat(this.totalAnestesicos) + parseFloat(this.totalComun) + parseFloat(this.totalQuirurgico)).toFixed(2)
    },
    async getConsumoMedicamentos (id) {
      try {
        const response = await axios.get(apiUrl + `/cuentas/getSearch?search=${id}`)
        if (response.data && response.data.id) {
          this.idCuentaSeleccionada = response.data.id
          const responseTotales = await axios.get(apiUrl + `/cuentas/getTotales/Quirofano?id=${this.idCuentaSeleccionada}`)
          this.totalMedicamentos = responseTotales.data.totalMedicamentos.toFixed(2)
          this.totalComun = responseTotales.data.totalComun.toFixed(2)
          this.totalQuirurgico = responseTotales.data.totalQuirurgico.toFixed(2)
          this.totalAnestesicos = responseTotales.data.totalAnestesicos.toFixed(2)
          this.granTotalConsumos = (parseFloat(this.totalMedicamentos) + parseFloat(this.totalAnestesicos) + parseFloat(this.totalComun) + parseFloat(this.totalQuirurgico)).toFixed(2)
          // Hospitalizacion, Quirofano, Intensivo
          this.apiBaseConsumoMedicamento = apiUrl + `/detalle_consumo_medicamentos/list/${response.data.id}/Quirofano`
          this.cargarRevisionConsumos(response.data.id)
          this.apiBaseConsumoAnestesicos = apiUrl + `/detalle_consumo_medicamentos/listAnestesicos/${response.data.id}/Quirofano`
          this.apiBaseConsumoQuirurgico = apiUrl + `/detalle_consumo_quirugicos/list/${response.data.id}/Quirofano`
          this.apiBaseConsumoComun = apiUrl + `/detalle_consumo_comun/list/${response.data.id}/Quirofano`
        } else {
          console.error('No se encontró ninguna cuenta para el expediente:', id)
          this.alertErrorText = 'No se encontró ninguna cuenta para este paciente'
          this.showAlertError()
        }
      } catch (error) {
        console.error('Error al obtener la cuenta:', error)
      }
    },
    setData (data) {
      this.pacienteActual = this.nombreDe(data)
      this.form.name = data.nombres
      this.form.nombres = data.nombres + ' ' + data.apellidos
      this.form.apellidos = data.apellidos
      this.form.state = data.estado
      this.form.id = data.id
      this.form.motivo = data.cuentas[0].motivo
      this.form.motivo_egreso = data.cuentas[0].motivo_egreso
    },
    getHabitaciones (num) {
      axios.get(apiUrl + '/habitaciones/get', {
        params: {
          tipo: num
        }
      }).then((response) => {
        this.habitaciones = response.data
      })
    },
    onState () {
      let me = this
      axios
        .put(apiUrl + '/expedientes/changeState', {
          id: this.form.id,
          estado: this.selectedTrasOption,
          estado_anterior: 3,
          motivo: this.motivoTrasladoQuirofano,
          user: this.currentUser.user,
          fecha: null,
          hora: null
        })
        .then((response) => {
          me.alertVariant = 'info'
          me.showAlert()
          me.alertText = 'Se ha trasladado el paciente ' + me.form.nombres + ' exitosamente'

          // refrescar tabla y cerrar modal
          me.$refs.vuetable.refresh()
          me.$refs['modal-traslado'].hide()
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('There was an error!', error)
        })
    },
    onRelocation (action) {
      this.$v.$touch()
      if (this.selectedHab != null && (this.selectedTrasOption === 1 || this.selectedTrasOption === 4)) {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      } else {
        this.onState()
        this.$bvModal.hide('modal-traslado')
      }
    },

    /* AREA DE EXAMENES DE LABORATORIO */
    anular (id) {
      const me = this
      const ruta = apiUrl + `/Examenes_realizados/update?id=${id}`
      axios.put(ruta, {
        form: me.anularExamen
      })
        .then((response) => {
          me.alertVariant = 'success'
          me.showAlert()
          me.alertText = 'Se ha ANULADO el examen'
          me.ver_examen_realizado(id)
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = error.response.data.msg
          console.error('Error!', error)
        })
    },

    getFieldsByExamenId (examenId) {
      axios.get(apiUrl + '/campoLaboratorio/getByExamenId', {
        params: {
          id: examenId
        }
      })
        .then((response) => {
          this.camposResulado = response.data.map(item => ({
            id: item.id,
            nombre: item.nombre,
            unidades: item.unidades,
            resultado: '',
            id_tipo: item.id_examenes_almacenados
          }))
          const campos = response.data
          this.campos = campos
        })
        .catch((error) => {
          console.error('Error al obtener los campos del examen:', error)
        })
    },

    async guardarExamenRealizado () {
      const partes = this.formExamen.nacimiento.split('/')
      const fechaNacimiento = new Date(`${partes[2]}-${partes[1]}-${partes[0]}`)
      const hoy = new Date()
      let edad = hoy.getFullYear() - fechaNacimiento.getFullYear()

      const mesDiff = hoy.getMonth() - fechaNacimiento.getMonth()
      const diaDiff = hoy.getDate() - fechaNacimiento.getDate()

      if (mesDiff < 0 || (mesDiff === 0 && diaDiff < 0)) {
        edad--
      }

      this.formExamen.edad = edad
      this.formExamen.numero_muestra = 1

      if (this.selectedExamenes.length === 0) {
        this.alertVariant = 'danger'
        this.showAlertError()
        this.alertErrorText = 'Por favor seleccione al menos un examen'
        return
      }

      this.formExamen.id_examenes_almacenados = this.selectedExamenes.map(e => e.id)
      this.formExamen.total = this.TotalAPagar2

      try {
        await axios.post(apiUrl + '/Examenes_realizados/create', {
          form: this.formExamen
        })

        this.alertVariant = 'success'
        this.showAlert()
        this.alertText = 'Se han ingresado los exámenes de ' + this.formExamen.nombre + ' exitosamente'
        this.ver_examen_realizado(this.formExamen.id_expediente)
        this.selectedExamenes = []
        this.formExamen.total = 0
        this.formExamen.fecha_realizacion = ''
        this.TotalAPagar2 = 0
      } catch (error) {
        this.alertVariant = 'danger'
        this.showAlertError()
        this.alertErrorText = error.response?.data?.msg || 'Ha ocurrido un error al guardar los exámenes'
        console.error('Error!', error)
      }
    },
    async verResultado (id) {
      try {
        const response = await axios.get(apiUrl + `/detalleExamenRealizado/list?id=${id}`)
        if (response.data.data.length < 1) {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'El examen aun no posee resultados'
        } else {
          this.resultados = response.data.data
          this.$refs['modal-ver-resultados'].show()
        }
      } catch (error) {
        console.error('Error cargando insumos:', error)
      }
    },
    realizar_examen (id, nombre, apellido, cui, telefono, nacimiento) {
      this.pacienteActual = this.nombreDe({ nombres: nombre, apellidos: apellido })
      this.formExamen.nombre = nombre + ' ' + apellido
      this.formExamen.cui = cui
      this.formExamen.whatsapp = telefono
      this.formExamen.id_expediente = id
      this.formExamen.nacimiento = nacimiento

      this.formExamen.examenExterior = false
      this.formExamen.NewExpediente = false
    },
    ver_examen_realizado (id) {
      // Limpiar antes de traer: si el paciente no tiene examenes no deben quedar los del anterior.
      this.item_examenes = []
      this.selectedExamenes = []
      if (!id) return
      this.setPaciente(id)
      axios.get(apiUrl + `/Examenes_realizados/listId/${id}`
      ).then((response) => {
        this.item_examenes = response.data
      }).catch(() => {
        this.item_examenes = []
      })
    },
    async eliminarExamenRealizado (row) {
      if (parseFloat(row.pagado) !== 0) {
        this.alertErrorText = 'No se puede eliminar el estudio porque ya tiene un pago registrado.'
        this.alertCountDownError = 5
        return
      }
      const confirmado = await this.$bvModal.msgBoxConfirm(
        `¿Está seguro de eliminar el estudio "${row.nombre_examen}"?`,
        { title: 'Confirmar eliminación', okVariant: 'danger', okTitle: 'Eliminar', cancelTitle: 'Cancelar' }
      )
      if (!confirmado) return
      try {
        await axios.delete(apiUrl + '/examenes/eliminarExamen', {
          data: { id: row.id, id_cuenta: row.id_cuenta }
        })
        this.item_examenes = this.item_examenes.filter(e => e.id !== row.id)
      } catch (error) {
        this.alertErrorText = error.response?.data?.msg || 'Ocurrió un error al eliminar el estudio.'
        this.alertCountDownError = 5
      }
    },
    onSearch_id_examenes_almacenados (search, loading) {
      // Buscar por texto en el servidor y REEMPLAZAR las opciones (no acumular),
      // para que el desplegable muestre solo lo que coincide con lo escrito.
      axios.get(apiUrl + '/examenesAlmacenadosBuscar/getSearch', { params: { search: search, page: 1, perPage: 20, fecha: this.formExamen.fecha_realizacion || undefined } })
        .then((response) => {
          this.examenes_almacenadosCache = (response.data && response.data.data) || []
        })
        .catch((error) => {
          console.error('Error al buscar exámenes:', error)
        })
    },
    onPageChangeExa (page) {
      this.currentPageExa = page
      this.onSearch_id_examenes_almacenados('')
    },
    onSearchEncargado (search, loading) {
      if (search.length) {
        this.searchingEncargado(search, loading)
      }
    },
    searchingEncargado (search, loading) {
      axios.get(apiUrl + '/encargadoExamen/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.encargados = response.data
      })
    },
    onMotivoAssignment () {
      const motivo = this.form.motivo
      axios.put(apiUrl + '/cuentas/updateMotivoIngreso', {
        motivo: motivo,
        id: this.form.id
      })
        .then((response) => {
          this.alertVariant = 'primary'
          this.showAlert()
          this.alertText = 'Se ha actualizado el motivo de ingreso del expediente exitosamente'
          this.$refs.vuetable.refresh()
          this.closeModal('assignMotivo')
        })
        .catch((error) => {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    async updateHonorarioTotal (item) {
      try {
        await axios.patch(apiUrl + '/detalle_honorarios/updateTotal', {
          id: item.id,
          total: item.total,
          descripcion: item.descripcion,
          updated_by: this.currentUser.user
        })
        item.updated_by = this.currentUser.user
        this.alertVariant = 'success'
        this.showAlert()
        this.alertText = 'Honorario actualizado correctamente'
      } catch (error) {
        this.alertVariant = 'danger'
        this.showAlertError()
        this.alertErrorText = error.response?.data?.msg || 'Error al actualizar el honorario'
        console.error('Error al actualizar honorario:', error)
      }
    },
    async eliminarHonorario (item) {
      const confirmado = await this.$bvModal.msgBoxConfirm(
        `¿Eliminar el honorario de ${item.medico || 'el médico'} por Q${item.total}? Se restará de la cuenta.`,
        { title: 'Eliminar honorario', okVariant: 'danger', okTitle: 'Eliminar', cancelTitle: 'Cancelar', centered: true }
      )
      if (!confirmado) return
      try {
        await axios.put(apiUrl + '/detalle_honorarios/deactivate', {
          delete: { id: item.id, responsable: this.currentUser.user }
        })
        this.alertVariant = 'success'
        this.showAlert()
        this.alertText = 'Honorario eliminado correctamente'
        if (this.currentExpedienteId) await this.getDataHonorarios(this.currentExpedienteId)
      } catch (error) {
        this.alertVariant = 'danger'
        this.showAlertError()
        this.alertErrorText = error.response?.data?.msg || 'Error al eliminar el honorario'
        console.error('Error al eliminar honorario:', error)
      }
    },

    onMotivoEgresoAssignment () {
      const motivoE = this.form.motivo_egreso
      axios.put(apiUrl + '/cuentas/updateMotivoEgreso', {
        motivo_egreso: motivoE,
        id: this.form.id
      })
        .then((response) => {
          this.alertVariant = 'primary'
          this.showAlert()
          this.alertText = 'Se ha actualizado el motivo de egreso del expediente exitosamente'
          this.$refs.vuetable.refresh()
          this.closeModal('assignMotivoEgreso')
        })
        .catch((error) => {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },

    /* GENERAR CUENTA PARCIAL PARA EL PACIENTE */
    generarReporteCuentaParcial (id, nombres, apellidos) {
      this.idExpedienteDetalle = id
      this.idCuentaParcial = id
      axios.get(apiUrl + `/consumos/sumario/${id}`)
        .then((response) => {
          this.dataPDFsumario = response.data
          this.nombrePaciente = nombres + ' ' + apellidos
          this.fechaIngreso = this.dataPDFsumario.fechaFormateada
          this.mostrarReporte(response.data)
        })
        .catch((error) => {
          console.error('Error al generar el reporte de cuenta parcial:', error)
          this.alertErrorText = 'Hubo un problema al generar el reporte. Por favor, intente nuevamente.'
          this.showAlertError()
        })
    },
    mostrarReporte (data) {
      let totalDeuda = 0

      console.log(data)
      const UsoHabitaciones = data.costoTotal
      const UsoIntensivo = data.costoIntensivo
      const ConsumoTotal = data.consumos.reduce((acc, item) => acc + parseFloat(item.subtotal), 0)
      const ConsumoComunTotal = data.consumosComunes.reduce((acc, item) => acc + parseFloat(item.total), 0)
      const ConsumoMedicamentosTotal = data.consumosMedicamentos.reduce((acc, item) => acc + parseFloat(item.total), 0)
      const ConsumoAnestesicosTotal = data.consumosAnestesicos.reduce((acc, item) => acc + parseFloat(item.total), 0)
      let ConsumoQuirurgicosTotal = data.consumosQuirurgicos.reduce((acc, item) => acc + parseFloat(item.total), 0)
      const ExamenesTotal = data.examenes.reduce((acc, item) => acc + item.total, 0)
      const ServicioSalaOperacionesTotal = data.salaOperaciones.reduce((acc, item) => acc + parseFloat(item.total), 0)
      const HonorariosTotal = data.honorarios.reduce((acc, item) => acc + (parseFloat(item.total) || 0), 0) + (parseFloat(data.EmergenciasMedicoInterno) || 0)

      totalDeuda = HonorariosTotal + parseFloat(UsoHabitaciones) +
                  parseFloat(UsoIntensivo) +
                  parseFloat(ConsumoTotal) +
                  parseFloat(ConsumoComunTotal) +
                  parseFloat(ConsumoMedicamentosTotal) +
                  parseFloat(ConsumoAnestesicosTotal) +
                  parseFloat(ConsumoQuirurgicosTotal) +
                  parseFloat(ServicioSalaOperacionesTotal)

      this.reporte = {
        UsoHabitaciones: this.formatearMonto(UsoHabitaciones),
        UsoIntensivo: this.formatearMonto(UsoIntensivo),
        ConsumoTotal: this.formatearMonto(ConsumoTotal),
        ConsumoComunTotal: this.formatearMonto(ConsumoComunTotal),
        ConsumoMedicamentosTotal: this.formatearMonto(ConsumoMedicamentosTotal),
        ConsumoAnestesicosTotal: this.formatearMonto(ConsumoAnestesicosTotal),
        ConsumoQuirurgicosTotal: this.formatearMonto(ConsumoQuirurgicosTotal),
        ExamenesTotal: this.formatearMonto(ExamenesTotal),
        ServicioSalaOperacionesTotal: this.formatearMonto(ServicioSalaOperacionesTotal),
        TotalDeuda: this.formatearMonto(totalDeuda)
      }
      // Total que se manda a cuenta parcial (hospital + honorarios, sin laboratorio). Antes
      // solo se calculaba al generar el PDF y, sin el, se mandaba Q0.
      this.TotalApagar = totalDeuda

      this.$bvModal.show('reporteModal')
    },
    descargarExcelCuentaParcial () {
      cargarDetalle(this.idExpedienteDetalle, false)
        .then(d => excelDetalle(d, 'CUENTA DE HOSPITALIZACIÓN DETALLADA', 'cuenta_parcial'))
        .catch(() => {
          this.alertErrorText = 'No se pudo generar el Excel de la cuenta parcial. Intente de nuevo.'
          this.showAlertError()
        })
    },
    async pagar_CuentaParcial () {
      const ok = await this.$bvModal.msgBoxConfirm(
        `¿Enviar la cuenta parcial (Q${this.reporte.TotalDeuda}) a Caja → Cuentas parciales por cobrar? Se congela lo consumido hasta ahora y el paciente continúa aquí con una cuenta nueva.`,
        { title: 'Confirmar cuenta parcial', okTitle: 'Sí, enviar', cancelTitle: 'No', okVariant: 'danger', centered: true }
      )
      if (!ok) return
      const idCuentaParcial = this.idCuentaParcial
      axios.patch(apiUrl + `/cuentas/${idCuentaParcial}/ingresoParcialPago`, {
        TotalApagar: this.TotalApagar
      })
        .then((response) => {
          this.$refs.vuetable.refresh()
          this.idCuentaParcial = null
          this.$bvModal.hide('reporteModal')
          this.$bvModal.msgBoxOk((response.data && response.data.msg === 'La cuenta ya está en cuenta parcial')
            ? 'Esta cuenta parcial ya se había generado. Se cobra en Caja → Cuentas parciales por cobrar.'
            : 'Se generó la cuenta parcial con lo consumido hasta ahora; se cobra en Caja → Cuentas parciales por cobrar. El paciente continúa aquí con una cuenta nueva.', { title: 'Cuenta parcial', centered: true })
        })
        .catch((error) => {
          console.error(error)
          this.$bvModal.msgBoxOk((error.response && error.response.data && error.response.data.msg) || 'No se pudo enviar la cuenta parcial. Intente de nuevo.', { title: 'Cuenta parcial', centered: true })
        })
    },
    async generarPDF_CuentaParcial () {
      const FechaIngreso = this.fechaIngreso
      const data = this.dataPDFsumario
      const fechaActual = new Date()
      const fechaFormateada = fechaActual.toLocaleDateString('es-ES')
      const opcionesHora = { hour: '2-digit', minute: '2-digit', hour12: true }
      const horaFormateada = fechaActual.toLocaleTimeString('es-ES', opcionesHora)

      let mensajeDias

      if (!FechaIngreso) {
        mensajeDias = 'NO ASIGNADA'
      } else {
        const fechaIngreso = new Date(FechaIngreso)
        const diferenciaMs = fechaActual - fechaIngreso
        const diasDiferencia = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24))
        mensajeDias = diasDiferencia
      }
      // Dias cobrados por el backend (corte 2 PM): 46 horas son 2 dias, no 1 ni 3.
      if (data && data.diasEstancia) mensajeDias = data.diasEstancia

      try {
        const UsoHabitaciones = data.costoTotal
        const UsoIntensivo = data.costoIntensivo
        const EmergenciasMedicoInterno = data.EmergenciasMedicoInterno || 0
        const ConsumoTotal = data.consumos.reduce((acc, item) => acc + parseFloat(item.subtotal), 0)
        const ConsumoComunTotal = data.consumosComunes.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ConsumoMedicamentosTotal = data.consumosMedicamentos.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ConsumoAnestesicosTotal = data.consumosAnestesicos.reduce((acc, item) => acc + parseFloat(item.total), 0)
        let ConsumoQuirurgicosTotal = data.consumosQuirurgicos.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ExamenesTotal = data.examenes.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ServicioSalaOperacionesTotal = data.salaOperaciones.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const TotalHonorarios = data.honorarios.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const medicosOrdenados = data.honorarios.sort((a, b) => b.total - a.total)

        const TotalGeneral =
          UsoHabitaciones +
          UsoIntensivo +
          ConsumoTotal +
          ConsumoComunTotal +
          ConsumoMedicamentosTotal +
          ConsumoAnestesicosTotal +
          ConsumoQuirurgicosTotal +
          ServicioSalaOperacionesTotal +
          EmergenciasMedicoInterno

        const TotalGeneral2 =
          UsoHabitaciones +
          UsoIntensivo +
          ConsumoTotal +
          ConsumoComunTotal +
          ConsumoMedicamentosTotal +
          ConsumoAnestesicosTotal +
          ConsumoQuirurgicosTotal +
          ServicioSalaOperacionesTotal +
          EmergenciasMedicoInterno

        const TotalApagar = TotalGeneral2 + TotalHonorarios
        this.TotalApagar = TotalApagar
        const doc = new JsPDF()

        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A. QUETZALTENANGO', 110, 10, { align: 'center' })

        doc.setFontSize(10).setFont(undefined, 'normal')
        doc.text('CUENTA DE PACIENTE', 110, 14, { align: 'center' })

        doc.setFontSize(8).setFont(undefined, 'normal')
        doc.text('NOMBRE DEL PACIENTE:', 14, 20)
        doc.text(`${this.nombrePaciente}`, 50, 20)
        doc.text('_____________________________________________________________________________________________', 50, 21)

        doc.text('CUARTO NO.:', 14, 27)
        doc.text(`${data.numerohabitacion}`, 40, 27)
        doc.text('__________', 35, 28)

        doc.text('TIPO DE SERVICIO:', 60, 27)
        doc.text('', 87, 27)
        doc.text('___________________________', 87, 28)

        doc.text('D/ESTANCIA: ', 130, 27)
        doc.text(`${mensajeDias}`, 170, 27)
        doc.text('_____________________________', 150, 28)

        doc.text('MD TRATANTE:', 14, 34)
        doc.text(`${data.nombremedico}`, 36, 34)
        doc.text('______________________________________________________________________________________________________', 36, 35)

        // Los servicios van dentro de material quirúrgico, salvo el oxígeno que tiene su propio rubro.
        const OxigenoTotal = totalOxigeno(data.consumos)
        ConsumoQuirurgicosTotal = parseFloat(ConsumoQuirurgicosTotal) + parseFloat(ConsumoTotal) - OxigenoTotal
        doc.autoTable({
          body: [
            ['HOSPITALIZACION', `Q${UsoHabitaciones.toFixed(2)}`],
            ['SALA DE OPERACIONES', `Q${ServicioSalaOperacionesTotal.toFixed(2)}`],
            ['CONSUMO MEDICAMENTOS', `Q${ConsumoMedicamentosTotal.toFixed(2)}`],
            ['MATERIAL MEDICO QUIRÚRGICO', `Q${ConsumoQuirurgicosTotal.toFixed(2)}`],
            ['ANESTESICOS', `Q${ConsumoAnestesicosTotal.toFixed(2)}`],
            ['MATERIAL COMÚN', `Q${ConsumoComunTotal.toFixed(2)}`],
            ['OXÍGENO', `Q${OxigenoTotal.toFixed(2)}`],
            ['RECUPERACION', ''],
            ['INTENSIVO', `Q${UsoIntensivo.toFixed(2)}`],
            [`EMERGENCIAS  Medico Interno${data.medicoInterno ? `: ${data.medicoInterno}` : ''}`, `Q${EmergenciasMedicoInterno.toFixed(2)}`],
            ['OTROS', ''],
            ['TOTAL HOSPITALIZACION =', `Q${TotalGeneral2.toFixed(2)}`],
            // Descuento aprobado: solo si la cuenta lo tiene (el laboratorio va en su caja).
            ...(Number(data.descuentoAplicado) > 0 ? [[`DESCUENTO APLICADO (${data.descuentoPorcentaje}%) =`, `-Q${Number(data.descuentoAplicado).toFixed(2)}`]] : []),
            ['TOTAL MENOS DESCUENTO =', `Q${(TotalGeneral - (Number(data.descuentoAplicado) || 0)).toFixed(2)}`]
          ],
          startY: 41,
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          columnStyles: {
            0: { halign: 'left' },
            1: { halign: 'left' }
          },
          didParseCell: function (data) {
            const rowIndex = data.row.index
            const colIndex = data.column.index
            if (rowIndex >= 11 && colIndex === 0) {
              data.cell.styles.halign = 'right'
            }
          }
        })

        const nextTableStartY = doc.lastAutoTable.finalY + 10

        doc.setFontSize(12).setFont(undefined, 'normal')
        doc.text(`FECHA ${fechaFormateada} ${horaFormateada}`, 14, nextTableStartY)

        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('HONORARIOS MEDICOS Y OTROS SERVICIOS', 100, nextTableStartY + 15, { align: 'center' })

        const tableRows = medicosOrdenados.map((medico, index) => [
          index + 1,
          medico.medico.nombre,
          medico.descripcion,
          `Q${(Number(medico.total) || 0).toFixed(2)}`
        ])

        doc.autoTable({
          head: [['#', 'MEDICO', 'DESCRIPCION', 'VALOR']],
          body: tableRows,
          startY: nextTableStartY + 20,
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [240, 240, 240] }
        })

        const nextTableStartY2 = doc.lastAutoTable.finalY + 10

        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('LIQUIDACION', 100, nextTableStartY2, { align: 'center' })

        doc.autoTable({
          body: [
            ['TOTAL HOSPITALIZACION', `Q${TotalGeneral2.toFixed(2)}`],
            ['TOTAL LAB. BIOMEDICO E.O. S.A.', `Q${ExamenesTotal.toFixed(2)}`],
            ['TOTAL HONORARIOS MEDICOS Y OTROS SERVICIOS', `Q${TotalHonorarios.toFixed(2)}`],
            // Liquidacion para el paciente: incluye laboratorio (lo que se guarda en la cuenta, TotalApagar, no).
            ...(Number(data.descuentoAplicado) > 0 ? [['DESCUENTO VALIDADO', `-Q${Number(data.descuentoAplicado).toFixed(2)}`]] : []),
            ['TOTAL A PAGAR =', `Q${(TotalApagar + ExamenesTotal - (Number(data.descuentoAplicado) || 0)).toFixed(2)}`]
          ],
          startY: nextTableStartY2 + 5,
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          columnStyles: {
            0: { halign: 'left' },
            1: { halign: 'left' }
          },
          didParseCell: function (data) {
            const rowIndex = data.row.index
            const colIndex = data.column.index
            if (rowIndex >= 3 && colIndex === 0) {
              data.cell.styles.halign = 'right'
            }
          }
        })

        const nextTableStartY3 = doc.lastAutoTable.finalY + 10

        doc.setFontSize(10).setFont(undefined, 'normal')
        doc.text('_______________________________________', 110, nextTableStartY3, { align: 'center' })
        doc.text('Nombre y Firma del Cajero', 110, nextTableStartY3 + 5, { align: 'center' })

        doc.save(`cuenta_Parcial_${this.nombrePaciente}.PDF`)
      } catch (error) {
        console.error('Error al generar el reporte:', error)
        this.$alert('Ocurrió un error al generar el reporte. Por favor, intente de nuevo.', 'Error')
      }
    },
    formatearMonto (monto) {
      const montoNumerico = parseFloat(monto)
      if (isNaN(montoNumerico)) {
        return '0.00'
      }
      return montoNumerico.toFixed(2)
    },

    /* HISTORIAL DE LAS CUENTAS DEL EXPEDIENTE */
    generarHistorialCuentas (id) {
      this.$refs.historialCuenta.abrir(id)
    },

    async getPersonal () {
      try {
        const { data } = await axios.get(apiUrl + `/detalle_personal/getAll`)

        this.personalOptions = data.data
        console.log(this.personalOptions)
      } catch (error) {
        console.error(error)
      }
    },
    onSearchPaquetes (search) {
      if (search.length) {
        this.searchingPaquete(search)
      }
    },
    searchingPaquete (search) {
      axios.get(apiUrl + '/paquetes/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.paquetes = response.data
      })
    },
    async setPaquete (data) {
      // Marca que los consumos temporales provienen de un paquete, para que al
      // guardar se cobre como cargo único en vez de item por item.
      this.paqueteSeleccionado = data
      this.consumosTemporales = []
      const detallePaquetes = data.detalle_paquetes || []

      // Recolectar los ids por tipo y pedir existencia/inventariado en UNA sola
      // llamada (antes se hacia un getOne por item, en serie).
      const ids = { comun: [], quirurgico: [], medicamento: [] }
      detallePaquetes.forEach(el => {
        if (el.id_comun !== null) ids.comun.push(el.id_comun)
        else if (el.id_quirurgico !== null) ids.quirurgico.push(el.id_quirurgico)
        else if (el.id_medicamento !== null) ids.medicamento.push(el.id_medicamento)
      })

      let mapa = { comun: {}, quirurgico: {}, medicamento: {} }
      try {
        const { data: resp } = await axios.post(apiUrl + '/paquetes/existenciasInsumos', ids)
        mapa = resp
      } catch (error) {
        console.log(error)
      }

      for (const element of detallePaquetes) {
        let tipo = '0' // Quirurgico es 1, Comun es 2, 0 y 3 son medicamento
        let id
        let info = { existencia_actual: 0, inventariado: '' }

        if (element.id_comun !== null) {
          tipo = '2'; id = element.id_comun; info = mapa.comun[id] || info
        } else if (element.id_quirurgico !== null) {
          tipo = '1'; id = element.id_quirurgico; info = mapa.quirurgico[id] || info
        } else if (element.id_medicamento !== null) {
          tipo = '0'; id = element.id_medicamento; info = mapa.medicamento[id] || info
        }

        this.consumosTemporales.push({
          id: id,
          tipo: tipo,
          nombre: element.descripcion,
          cantidad_sugerida: parseInt(element.cantidad),
          cantidad: parseInt(element.cantidad),
          precio_venta: parseFloat(parseFloat(element.subtotal) / parseInt(element.cantidad)),
          existencias: info.existencia_actual,
          inventariado: info.inventariado
        })
      }

      this.closeModal('paquete')
      if ([9, 10].includes(this.currentUser.user_type)) {
        this.showModal('modal-1-movimiento2')
      } else {
        this.showModal('modal-1-movimiento')
      }
    }
  }
}
</script>
<style>
.center-text {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%; /* Adjust this if needed */
  text-align: center;
}
.custom-editor {
  height: 350px; /* Adjust the height as needed */
}
.custom-editor .ql-editor {
  color: #333; /* Adjust the color value to make the text darker */
}
.mt-negativo {
  margin-top: -3%;
}
.mt-negativo-r1{
  margin-top: -2%;
}
.fila-dia {
  background-color: #cfe2ff !important;  /* azul claro */
}

.fila-noche {
  background-color: #f8d7da !important;  /* rojo claro */
}
</style>
