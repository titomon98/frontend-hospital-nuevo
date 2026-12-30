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
    <b-modal id="modal-2-expediente" ref="modal-2-expediente" size="xl" title="Editar expediente">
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
        <div>
          <b-tabs content-class="mt-3">
            <b-tab title="Paciente" active>
              <b-row class="ml-2">
                <b-col md="2">
                  <b-form-group label="Nombre:">
                    <span class="required-asterisk" style="position: absolute; top: 50%; transform: translateY(-50%); right: 5px; color: red;"></span>
                    <b-form-input
                      v-model.trim="$v.form.nombre.$model"
                      :class="{'is-invalid': $v.form.nombre.$error}"
                      placeholder="Ingresar nombre"
                      required
                    ></b-form-input>
                    <div v-if="$v.form.nombre.$error" class="invalid-feedback">
                      <div v-if="!$v.form.nombre.required.$error">Debe ingresar nombre</div>
                      <div v-if="!$v.form.nombre.ValidateName.$error">El nombre solo debe contener letras mayúsculas y con tildes</div>
                    </div>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Apellidos:">
                    <b-form-input
                      v-model.trim="$v.form.apellidos.$model"
                      :class="{'is-invalid': $v.form.apellidos.$error}"
                      placeholder="Ingresar apellidos"
                    ></b-form-input>
                    <div v-if="$v.form.apellidos.required.$invalid" class="invalid-feedback">
                      Ingresar los apellidos
                    </div>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Apellido de casada: ">
                    <b-form-input
                      v-model.trim="form.casada"
                      placeholder="Ingresar apellido de casada"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Fecha de nacimiento:">
                    <b-form-input
                      type="date"
                      v-model.trim="$v.form.nacimiento.$model"
                      :class="{'is-invalid': $v.form.nacimiento.$error}"
                      placeholder="Ingresar fecha de nacimiento"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Telefono:">
                    <b-form-input
                      v-model.trim="$v.form.telefono.$model"
                      :class="{'is-invalid': $v.form.telefono.$error}"
                      placeholder="Ingresar telefono"
                    ></b-form-input>
                    <div v-if="$v.form.telefono.required.$invalid" class="invalid-feedback">
                      Debe ingresar el telefono
                    </div>
                    <div v-if="$v.form.telefono.numeric.$invalid" class="invalid-feedback">
                      Debe ingresar unicamente numeros
                    </div>
                  </b-form-group>
                </b-col>
                <!-- columna -->
                <b-col md="2">
                  <b-form-group label="Sexo:">
                    <v-select
                      name="type"
                      v-model="form.generos"
                      :options="generos"
                      placeholder="Seleccione el sexo"
                    />
                  </b-form-group>
                </b-col>

              </b-row>
              <b-row class="ml-2">
                <!-- columna -->
                <b-col md="2">
                  <b-form-group label="CUI:">
                    <b-form-input
                      v-model.trim="$v.form.cui.$model"
                      :class="{'is-invalid': $v.form.cui.$error}"
                      placeholder="Ingresar el CUI"
                    ></b-form-input>
                    <div v-if="$v.form.cui.$error" class="invalid-feedback">
                      El valor del CUI debe ser numerico.
                    </div>
                    <div v-if="$v.form.cui.numeric.$invalid" class="invalid-feedback">
                      Debe ingresar unicamente numeros
                    </div>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Nacionalidad:">
                    <v-select
                      name="type"
                      v-model="form.nacionalidad"
                      :options="nacionalidades"
                      placeholder="Seleccione nacionalidad"
                    />
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Dirección:">
                    <b-form-input
                      v-model.trim="$v.form.direccion.$model"
                      :class="{'is-invalid': $v.form.direccion.$error}"
                      placeholder="Ingresar dirección"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Lugar de nacimiento:">
                    <b-form-input
                      v-model.trim="form.lugar_nacimiento"
                      placeholder="Ingresar lugar de nacimiento"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Profesión u oficio:">
                    <b-form-input
                      v-model.trim="form.profesion"
                      placeholder="Ingresar profesión"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Estado civil:">
                    <v-select
                      name="type"
                      v-model="form.estado_civil"
                      :options="estados_civiles"
                      placeholder="Seleccione estado civil"
                    />
                  </b-form-group>
                </b-col>
              </b-row>
              <b-row  class="ml-2">
                <b-col md="2">
                  <b-form-group label="Nombre del padre:">
                    <b-form-input
                      v-model.trim="form.nombre_padre"
                      placeholder="Ingresar nombre del padre"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Nombre de la madre:">
                    <b-form-input
                      v-model.trim="form.nombre_madre"
                      placeholder="Ingresar nombre de la madre"
                    ></b-form-input>
                  </b-form-group>
                </b-col>
                <b-col md="2">
                  <b-form-group label="Otras hospitalizaciones:">
                    <b-form-select v-model="form.otras_hospitalizaciones" :options="[{ value: null, text: 'Seleccione' }, 'Sí', 'No']"></b-form-select>
                  </b-form-group>
                </b-col>
              </b-row>
            </b-tab>
            <b-tab title="Encargado">
              <b-row class="ml-2">
              <!-- columna -->
              <b-col md="4">
                <b-form-group label="Nombre:">
                  <b-form-input
                    v-model.trim="$v.form.nombre_encargado.$model"
                    :class="{'is-invalid': $v.form.nombre_encargado.$error}"
                    placeholder="Ingresar nombre"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <b-col md="2">
                <b-form-group label="Telefono:">
                  <b-form-input
                    v-model.trim="$v.form.contacto_encargado.$model"
                    :class="{'is-invalid': $v.form.contacto_encargado.$error}"
                    placeholder="Ingresar telefono"
                  ></b-form-input>
                  <div v-if="$v.form.contacto_encargado.numeric.$invalid" class="invalid-feedback">
                    Debe ingresar unicamente numeros
                  </div>
                </b-form-group>
              </b-col>
              <!-- columna -->
              <b-col md="2">
                <b-form-group label="CUI:">
                  <b-form-input
                    v-model.trim="$v.form.cui_encargado.$model"
                    :class="{'is-invalid': $v.form.cui_encargado.$error}"
                    placeholder="Ingresar el CUI"
                  ></b-form-input>
                  <div v-if="$v.form.cui_encargado.$error" class="invalid-feedback">
                    El valor del CUI debe ser numerico.
                  </div>
                </b-form-group>
              </b-col>
              <b-col md="2">
                <b-form-group label="Estado civil:">
                  <v-select
                    name="type"
                    v-model="form.estado_civil_encargado"
                    :options="estados_civiles"
                    placeholder="Seleccione estado civil de encargado"
                  />
                </b-form-group>
              </b-col>
              <b-col md="2">
                <b-form-group label="Parentesco:">
                  <v-select
                    name="type"
                    v-model="form.parentesco_encargado"
                    :options="parentescos"
                    placeholder="Seleccione parentesco"
                  />
                  <b-form-input
                    v-if="form.parentesco_encargado === 'Otro'"
                    v-model="parentescoOtro"
                    class="mt-1"
                    placeholder="Especifique parentesco"
                    @input="parentescoOtro = ($event || '').toUpperCase()"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <!-- columna -->
            </b-row>
            <b-row class="ml-2">
              <b-col md="4">
                <b-form-group label="Dirección de encargado:">
                  <b-form-input
                    v-model.trim="form.direccion_encargado"
                    placeholder="Ingresar dirección"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <b-col md="4">
                <b-form-group label="Profesión u oficio de encargado:">
                  <b-form-input
                    v-model.trim="form.profesion_encargado"
                    placeholder="Ingresar profesión u oficio"
                  ></b-form-input>
                </b-form-group>
              </b-col>
            </b-row>
            </b-tab>
            <b-tab title="Cónyugue">
              <b-row class="ml-2">
              <!-- columna -->
              <b-col md="2">
                <b-form-group label="Nombre:">
                  <b-form-input
                    v-model.trim="form.nombre_conyuge"
                    placeholder="Ingresar nombre de conyuge"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <b-col md="2">
                <b-form-group label="Telefono:">
                  <b-form-input
                    v-model.trim="form.telefono_conyuge"
                    placeholder="Ingresar telefono de conyuge"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <!-- columna -->
              <b-col md="4">
                <b-form-group label="Dirección de conyuge:">
                  <b-form-input
                    v-model.trim="form.direccion_conyuge"
                    placeholder="Ingresar dirección de conyuge"
                  ></b-form-input>
                </b-form-group>
              </b-col>
              <!-- columna -->
            </b-row>
          </b-tab>
          </b-tabs>
        </div>
      </b-form>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="onValidate('update')"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('update')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-1-habitacion" ref="modal-1-habitacion" title="Asignar habitación" size="xl">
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
                <b-row class="ml-8">
                    <b-col md="4">
                        <b-form-group label="Fecha de ingreso:">
                        <b-form-input
                            type="date"
                            v-model.trim="$v.form.fecha.$model"
                            :class="{'is-invalid': $v.form.fecha.$error}"
                            placeholder="Ingresar fecha de ingreso"
                        ></b-form-input>
                        </b-form-group>
                    </b-col>
                    <b-col md="4">
                        <b-form-group label="Hora de ingreso:">
                        <b-form-input
                            type="time"
                            v-model.trim="$v.form.hora.$model"
                            :class="{'is-invalid': $v.form.hora.$error}"
                            placeholder="Ingresar hora de ingreso"
                        ></b-form-input>
                        </b-form-group>
                    </b-col>
                </b-row>
                <b-row class="ml-8 mb-2">
                    <b-col md="12">
                        <b-form-checkbox v-model="form.corregir" :value="true" :unchecked-value="false">
                          Corrección: la habitación actual estaba mal asignada (toda la estancia se cobra en la nueva habitación; no es traslado y no cambia el ingreso)
                        </b-form-checkbox>
                    </b-col>
                </b-row>
                <b-row  class="ml-9">
                    <b-col md="3">
                        <b-form-group label="Área a la que ingresa:">
                        <b-form-radio
                            v-model="form.selectedOption"
                            value="hospi"
                            name="customRadio1"
                        >Hospitalización</b-form-radio>
                        <b-form-radio
                            v-model="form.selectedOption"
                            value="quirofano"
                            name="customRadio1"
                        >Quirófano</b-form-radio>
                        <b-form-radio
                            v-model="form.selectedOption"
                            value="intensivo"
                            name="customRadio1"
                        >Intensivo</b-form-radio>
                        </b-form-group>
                    </b-col>
                    <b-col md="3">
                        <b-form-group label="Paciente:">
                        <b-form-radio
                            v-model="form.tipo_paciente"
                            value="0"
                            name="customRadio"
                            @change="getHabitaciones()"
                        >Normal</b-form-radio>
                        <b-form-radio
                            v-model="form.tipo_paciente"
                            value="1"
                            name="customRadio"
                            @change="getHabitaciones()"
                        >Ambulatorio</b-form-radio>
                        </b-form-group>
                    </b-col>
                    <b-col md="7">
                    <b-form-group label="Cuartos">
                      <div v-for="item in tiposHabitacionesFiltrados" :key="item.tipo">
                        <b-row>
                          <b-col cols="4">
                            <h6 class="mt-2">{{ item.nombre }}</h6>
                            <b-form-checkbox
                              v-if="form.selectedOption == 'hospi'"
                              v-model="form.estudioDeSueno"
                              value="1"
                              class="mt-2 mb-4"
                            >Estudio de sueño</b-form-checkbox>
                            <b-form-checkbox
                              v-if="form.selectedOption == 'hospi'"
                              v-model="form.estudioDeSueno"
                              value="2"
                              class="mt-2 mb-4"
                            >Quimioterapia</b-form-checkbox>
                          </b-col>
                          <b-col
                            v-for="habitacion in habitacionesPorTipo(item.tipo)"
                            :key="habitacion.id"
                            cols="2"
                          >
                            <b-button
                              :variant="getButtonVariant(habitacion)"
                              @click="form.habitacion = habitacion.id"
                              class="mb-4 room-button"
                              :class="{ 'disabled-room': habitacion.estado !== 1 }"
                              v-b-tooltip.hover="{ title: getRoomTooltip(habitacion.estado) }"
                              block
                              :disabled="habitacion.estado !== 1"
                            >
                              {{ habitacion.numero }}
                            </b-button>
                          </b-col>
                        </b-row>
                      </div>
                    </b-form-group>
                  </b-col>
                </b-row>
            </b-card-body>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <span class="mr-auto">Tipo de paciente: <strong>{{ tipoDePaciente(form) }}</strong></span>
        <b-button variant="primary" @click="
          onRoomAssignment()
        "
          >Asignar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-1-habitacion')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-3-medico" ref="modal-3-medico" title="Asignar médico" size="md">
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
              <v-select
                name="type"
                v-model = "selectedDoctor"
                :options="doctors"
                :reduce="doc => doc.value"
                placeholder="Seleccione un médico"
                label='text'
                @search="onSearchMedicos"/>
            </b-card-body>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="
          onDoctorAssignment()
        "
          >Asignar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-3-medico')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-4-nota" ref="modal-4-nota" title="Agregar nota de ingreso" size="md">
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
                <b-form-input
                  v-model.trim="form.motivo"
                  placeholder="Ingresar nota de ingreso a hospital"
                ></b-form-input>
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
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Asignación de habitación</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-input id="search" placeholder="Buscar por nombre, apellidos, expediente o CUI..." @input="(val) => searchChange(val)" />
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
            <div class="table-responsive">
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
                <!-- Estado -->
                <div slot="estado" slot-scope="props">
                  <button v-if="props.rowData.estado === 1" type="button" class="btn btn-success" disabled>INGRESADO EN HOSPITAL</button>
                  <button v-if="props.rowData.estado === 2" type="button" class="btn btn-warning" disabled>EGRESADO</button>
                  <button v-if="props.rowData.estado === 3" type="button" class="btn btn-success" disabled>INGRESADO EN QUIRÓFANO</button>
                  <button v-if="props.rowData.estado === 4" type="button" class="btn btn-success" disabled>INGRESADO EN INTENSIVO</button>
                  <button v-if="props.rowData.estado === 5" type="button" class="btn btn-success" disabled>INGRESADO EN EMERGENCIA</button>
                  <button v-if="props.rowData.estado === 6" type="button" class="btn btn-dark" disabled>DESAHUCIADO</button>
                  <button v-if="props.rowData.estado === 7" type="button" class="btn btn-dark" disabled>ALTA MÉDICA</button>
                  <button v-if="props.rowData.estado === 8" type="button" class="btn btn-dark" disabled>EGRESO CONTRAINDICADO</button>
                  <button v-if="props.rowData.estado === 9" type="button" class="btn btn-dark" disabled>REFERIDO A OTRA UBICACIÓN</button>
                  <button v-if="props.rowData.estado === 10" type="button" class="btn btn-dark" disabled>EXPEDIENTE Y ASIGNACIÓN INCOMPLETOS</button>
                  <button v-if="props.rowData.estado === 11" type="button" class="btn btn-dark" disabled>EXPEDIENTE INCOMPLETO</button>
                  <button v-if="props.rowData.estado === 0" type="button" class="btn btn-dark" disabled>FALLECIDO</button>
                </div>
                <!-- Botones -->
                <template slot="actions" slot-scope="props">
                  <b-button-group>
                      <b-button
                          v-b-tooltip.top="'Asignar habitación'"
                          @click="setData(props.rowData)
                          $bvModal.show('modal-1-habitacion')"
                          class="mb-2 mt-2 button-spacing"
                          size="sm"
                          variant="success"
                          :disabled="!hasPermission([5])"
                      >
                          Asignar habitación
                      </b-button>
                      <b-button
                          v-b-tooltip.top="'Asignar médico'"
                          @click="setData(props.rowData)
                          $bvModal.show('modal-3-medico')
                          getDoctors()"
                          class="mb-2 mt-2 button-spacing"
                          size="sm"
                          variant="dark"
                          :disabled="!hasPermission([5])"
                      >
                          Asignar médico
                      </b-button>
                      <b-button
                          v-b-tooltip.top="'Agregar nota de ingreso'"
                          @click="setData(props.rowData)
                          $bvModal.show('modal-4-nota')"
                          class="mb-2 mt-2 button-spacing"
                          size="sm"
                          variant="primary"
                          :disabled="!hasPermission([5])"
                      >
                          Agregar nota de ingreso
                      </b-button>
                  </b-button-group>
                </template>
                <!-- Paginacion -->
              </vuetable>
              <vuetable-pagination-bootstrap
                ref="pagination"
                @vuetable-pagination:change-page="onChangePage"
              />
            </div>
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { xray } from '../../../../config/pluginInit'
import DatatableHeading from '../../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { helpers, numeric, required } from '@vuelidate/validators'
import axios from 'axios'
import { apiUrl } from '../../../../config/constant'
import { tipoDePaciente } from '../../../../Utils/index'
import moment from 'moment'
import { mapGetters } from 'vuex'

export default {
  name: 'Asignar',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
  },
  setup () {
    return { $v: useVuelidate() }
  },
  async beforeMount () {
    this.getHabitaciones()
  },
  mounted () {
    xray.index()
  },
  data () {
    return {
      from: 0,
      totalSUM: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      form: {
        id: 0,
        name: '',
        nombre: '',
        apellidos: '',
        expediente: '',
        casada: '',
        nacimiento: null,
        cui: null,
        nacionalidad: null,
        telefono: '',
        direccion: '',
        generos: '',
        nombre_encargado: '',
        contacto_encargado: '',
        parentesco_encargado: '',
        state: 1,
        estado_civil: null,
        profesion: '',
        nombre_madre: '',
        nombre_padre: '',
        lugar_nacimiento: '',
        otras_hospitalizaciones: null,
        estado_civil_encargado: null,
        profesion_encargado: '',
        direccion_encargado: '',
        cui_encargado: '',
        nombre_conyuge: '',
        direccion_conyuge: '',
        telefono_conyuge: '',
        selectedOption: 'hospi',
        assignedDoctor: 0,
        tipo_paciente: '0',
        motivo: ' ',
        fecha: null,
        hora: null,
        habitacion: null,
        estudioDeSueno: 0,
        tipo_cuenta: 1,
        cuenta: 0,
        corregir: false
      },
      selectedDoctor: [],
      habitaciones: [],
      nacionalidades: ['Guatemala', 'El Salvador', 'México', 'Honduras', 'Belice', 'Otro'],
      generos: ['Masculino', 'Femenino'],
      parentescos: ['Padre/Madre', 'Hermano/a', 'Hijo/a', 'Cónyuge', 'Otro'],
      parentescoOtro: '',
      estados_civiles: ['Soltero/a', 'Casado/a', 'Viudo/a', 'Separado/a', 'Divorciado/a', 'Otro'],
      doctors: [],
      totPagado: 0,
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      alertVariant: '',
      selectedAccount: null,
      cuentas: [],
      selectedTrasOption: 4,
      selectedPayment: [],
      fieldsAccounts: [
        {
          key: 'numero',
          label: 'Numero',
          sortable: true
        },
        {
          key: 'motivo',
          label: 'Motivo',
          sortable: true
        },
        {
          key: 'pendiente_de_pago',
          label: 'Total a pagar',
          sortable: true
        },
        {
          key: 'seleccion',
          label: 'Selección',
          sortable: true
        }
      ],
      paymentOptions: [
        { text: 'Efectivo', value: 1 },
        { text: 'Tarjeta', value: 2 },
        { text: 'Depósito', value: 3 },
        { text: 'Cheque', value: 4 },
        { text: 'Seguro', value: 5 }
      ],
      paymentType: {
        Efectivo: 0,
        Tarjeta: 0,
        Deposito: 0,
        Cheque: 0,
        Seguro: 0
      },
      paymentSum: 0,
      totalPayment: 0,
      apiBase: apiUrl + '/expedientes/listAsignar',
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
          title: 'Médico asignado',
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
        },
        {
          name: 'habitacione.numero',
          title: 'Habitación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'nombre_encargado',
          sortField: 'nombre_encargado',
          title: 'Nombre de encargado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'contacto_encargado',
          sortField: 'contacto_encargado',
          title: 'Contacto de encargado',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:estado',
          title: 'Estado',
          titleClass: '',
          dataClass: 'text-muted',
          width: '25%'
        }
      ],
      tiposHabitaciones: [
        { tipo: 'Privada', nombre: 'Cuartos Privados' },
        { tipo: 'Especial', nombre: 'Cuartos Especiales' },
        { tipo: 'Semi-privada', nombre: 'Cuartos Semi-privados' },
        { tipo: 'Intensivo', nombre: 'Intensivo' },
        { tipo: 'Intermedio', nombre: 'Intermedio' }
      ]
    }
  },
  validations () {
    return {
      form: {
        nombre: {
          required, ValidateName: helpers.regex(/^[A-ZÁÉÍÓÚÜÑ\s]+$/)
        },
        apellidos: {
          required, ValidateName: helpers.regex(/^[A-ZÁÉÍÓÚÜÑ\s]+$/)
        },
        telefono: {
          required, numeric
        },
        nacimiento: {
          required
        },
        cui: {
          numeric, required
        },
        direccion: {
          required
        },
        // Encargado opcional: hay pacientes sin nadie que quiera quedar como encargado.
        nombre_encargado: {
          ValidateName: helpers.regex(/^[A-ZÁÉÍÓÚÜÑ\s]+$/)
        },
        contacto_encargado: {
          numeric
        },
        cui_encargado: {
          numeric
        },
        telefono_conyuge: {
          numeric
        },
        fecha: {
          required
        },
        hora: {
          required
        },
        habitacion: {
          required
        }
      }
    }
  },
  computed: {
    tiposHabitacionesFiltrados () {
      if (this.form.selectedOption === 'intensivo') {
        return this.tiposHabitaciones.filter(t => t.tipo.toLowerCase() === 'intensivo')
      }
      return this.tiposHabitaciones
    },
    habitacionesPorTipo () {
      return (tipo) => {
        return this.habitaciones.filter(h => h.tipo.toUpperCase() === tipo.toUpperCase())
      }
    },
    ...mapGetters({
      currentUser: 'currentUser'
    })
  },
  methods: {
    tipoDePaciente,
    getButtonVariant (habitacion) {
      if (this.form.habitacion === habitacion.id) return 'primary'
      return habitacion.estado === 1 ? 'success' : 'outline-secondary'
    },
    getRoomTooltip (estado) {
      const status = {
        0: 'Deshabilitada',
        1: 'Disponible',
        2: 'Ocupada'
      }
      return status[estado] || 'No disponible'
    },
    hasPermission (blockedRoles = []) {
      return !blockedRoles.includes(this.currentUser.user_type)
    },
    openModal (modal, action) {
      switch (modal) {
        case 'save': {
          this.$v.$reset()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'update': {
          break
        }
      }
    },
    closeModal (action) {
      switch (action) {
        case 'update': {
          this.$v.$reset()
          this.$refs['modal-2-expediente'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'assignRoom': {
          this.$refs['modal-1-habitacion'].hide()
          break
        }
        case 'assignDoctor': {
          this.$refs['modal-3-medico'].hide()
          break
        }
        case 'assignMotivo': {
          this.form.motivo = ''
          this.$refs['modal-4-nota'].hide()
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
    setData (data) {
      this.form.id = data.id
      this.form.name = data.nombres + ' ' + data.apellidos
      this.form.nombre = data.nombres
      this.form.apellidos = data.apellidos
      this.form.casada = data.casada
      this.form.nacimiento = data.nacimiento
      this.form.cui = data.cui
      this.form.nacionalidad = data.nacionalidad
      this.form.telefono = data.telefono
      this.form.direccion = data.direccion
      this.form.generos = data.genero
      this.form.nombre_encargado = data.nombre_encargado
      this.form.contacto_encargado = data.contacto_encargado
      if (data.parentesco_encargado && !this.parentescos.includes(data.parentesco_encargado)) {
        this.form.parentesco_encargado = 'Otro'
        this.parentescoOtro = data.parentesco_encargado
      } else {
        this.form.parentesco_encargado = data.parentesco_encargado
        this.parentescoOtro = ''
      }
      this.form.estado_civil = data.estado_civil
      this.form.profesion = data.profesion
      this.form.nombre_madre = data.nombre_madre
      this.form.nombre_padre = data.nombre_padre
      this.form.lugar_nacimiento = data.lugar_nacimiento
      this.form.otras_hospitalizaciones = data.otras_hospitalizaciones || null
      this.form.estado_civil_encargado = data.estado_civil_encargado
      this.form.cui_encargado = data.cui_encargado
      this.form.profesion_encargado = data.profesion_encargado
      this.form.nombre_conyuge = data.nombre_conyuge
      this.form.direccion_conyuge = data.direccion_conyuge
      this.form.telefono_conyuge = data.telefono_conyuge
      this.form.expediente = data.expediente
      this.form.state = data.estado
      const cuenta = data.cuentas.at(-1)
      this.form.cuenta = cuenta?.id
      // Se empieza con el tipo de ESTE paciente: antes quedaba marcado el del paciente anterior.
      this.form.selectedOption = 'hospi'
      this.form.tipo_paciente = cuenta?.tipo_paciente === 'Ambulatorio' ? '1' : '0'
      this.form.estudioDeSueno = { 'Estudio de sueño': '1', 'Quimioterapia': '2' }[cuenta?.tipo_paciente] || 0
      this.form.habitacion = null
      this.form.corregir = false
      this.selectedDoctor = []
      const today = new Date()
      const yyyy = today.getFullYear()
      const mm = String(today.getMonth() + 1).padStart(2, '0')
      const dd = String(today.getDate()).padStart(2, '0')
      this.form.fecha = `${yyyy}-${mm}-${dd}`
      this.form.hora = today.toTimeString().split(' ')[0]
      this.getCuentas(data.id)
    },
    /* Guardar */
    onUpdate () {
      const me = this
      const form = { ...me.form }
      if (form.parentesco_encargado === 'Otro') {
        form.parentesco_encargado = (me.parentescoOtro || '').toUpperCase()
      }
      axios.put(apiUrl + '/expedientes/update', {
        form, user: me.currentUser.user })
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
    getCuentas (num) {
      this.totalSUM = 0
      axios.get(apiUrl + '/cuentas/getByExp', {
        params: {
          id: num
        }
      }).then((response) => {
        this.totalSUM = response.data
          .map(item => item.pendiente_de_pago)
          .reduce((sum, value) => sum + value, 0)
        this.cuentas = response.data
        this.form.motivo = this.cuentas[0].motivo
      })
    },
    getDoctors (search) {
      axios.get(apiUrl + '/medicos/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.doctors = response.data.map(medico => ({
          value: medico.id,
          text: medico.nombre
        }))
      })
    },
    onSearchMedicos (search) {
      if (search.length) {
        this.getDoctors(search)
      }
    },
    onPatientQuit () {
      this.paymentSum = parseFloat(this.paymentType.Efectivo) + parseFloat(this.paymentType.Tarjeta) + parseFloat(this.paymentType.Deposito) + parseFloat(this.paymentType.Cheque) + parseFloat(this.paymentType.Seguro)
      if (this.selectedAccount === null) {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      } else {
        let me = this
        axios.put(apiUrl + '/cuentas/deactivate',
          {
            id: this.selectedAccount,
            total_pagado: parseFloat(this.totPagado) + parseFloat(this.paymentSum),
            pendiente_de_pago: parseFloat(parseFloat(this.totalPayment) - parseFloat(this.paymentSum)),
            efectivo: this.paymentType.Efectivo,
            tarjeta: this.paymentType.Tarjeta,
            deposito: this.paymentType.Deposito,
            cheque: this.paymentType.Cheque,
            seguro: this.paymentType.Seguro,
            total: this.paymentSum,
            tipo: 'adelanto'
          })
          .then(
            this.selectedAccount = null,
            this.paymentType.Efectivo = 0,
            this.paymentType.Tarjeta = 0,
            this.paymentType.Deposito = 0,
            this.paymentType.Cheque = 0,
            this.paymentType.Seguro = 0,
            this.paymentSum = 0,
            me.alertVariant = 'info',
            me.showAlert(),
            me.alertText = 'Se ha pagado por adelantado la cuenta del paciente ' + me.form.name + ' exitosamente',
            me.$refs.vuetable.refresh(),
            me.$refs['modal-1-pago'].hide()
          )
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
    },
    onRowSelected (items) {
      this.selectedAccount = items[0].id
      this.totalPayment = items[0].pendiente_de_pago
      this.totPagado = items[0].total_pagado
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
          this.alertText = 'Se ha actualizado el motivo de ingreso del expediente ' + this.form.expediente + ' exitosamente'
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
    onDoctorAssignment () {
      this.form.assignedDoctor = this.selectedDoctor
      axios.put(apiUrl + '/expedientes/assignDoctor', {
        form: this.form })
        .then((response) => {
          this.alertVariant = 'primary'
          this.showAlert()
          this.alertText = 'Se ha actualizado el expediente ' + this.form.expediente + ' exitosamente'
          this.$refs.vuetable.refresh()
          this.closeModal('assignDoctor')
        })
        .catch((error) => {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    onRoomAssignment () {
      this.form.assignedDoctor = this.selectedDoctor
      if (this.form.habitacion === null) {
        this.alertVariant = 'danger'
        this.showAlertError()
        this.alertErrorText = 'No ha seleccionado ninguna habitación para asignar al paciente'
        return
      }
      axios.put(apiUrl + '/expedientes/assignRoom', {
        form: this.form,
        user: this.currentUser.user
      })
        .then((response) => {
          this.alertVariant = 'primary'
          this.showAlert()
          this.alertText = 'Se asignó la habitación al expediente ' + this.form.expediente + ' como ' + tipoDePaciente(this.form)
          this.$refs.vuetable.refresh()
          this.getHabitaciones()
          this.form.habitacion = null
          this.form.corregir = false
          this.closeModal('assignRoom')
        })
        .catch((error) => {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    getHabitaciones () {
      let num = 0
      return axios.get(apiUrl + '/habitaciones/getAll', {
        params: { tipo: num }
      }).then((response) => {
        this.habitaciones = response.data
      }).catch((error) => {
        console.error('Error al cargar habitaciones:', error)
      })
    }
  }
}
</script>
<style>
  .disabled-room {
    background-color: #9e9e9e !important;
    border-color: #7d7d7d !important;
    color: white !important;
    cursor: not-allowed;
    opacity: 1 !important
  }

  .room-button:disabled {
    opacity: 1 !important
  }
</style>
