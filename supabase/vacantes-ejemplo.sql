-- =========================================================
-- AMAC Empleo · Vacantes de ejemplo
-- Ejecutar DESPUÉS de registrar la primera empresa desde la aplicación.
-- Carga 7 vacantes a nombre de la empresa registrada más antigua:
-- 6 activas (2 con teléfono de contacto) y 1 pausada.
-- =========================================================
insert into public.vacantes
  (empresa_id, titulo, sueldo, ubicacion, horario, categoria, descripcion, requisitos, prestaciones, telefono_contacto, estado)
select e.id, v.titulo, v.sueldo, v.ubicacion, v.horario, v.categoria, v.descripcion, v.requisitos, v.prestaciones, v.telefono, v.estado
from (select id from public.perfiles where rol = 'empresa' order by creado_en limit 1) as e
cross join (values
  ('Cajero(a) de medio tiempo', 7500, 'San Pedro Garza García', 'Matutino', 'Comercio',
   'Cobrar en caja, dar cambio y atender con amabilidad a los clientes.',
   'Saber leer, escribir y hacer cuentas básicas. No se necesita experiencia.',
   'Prestaciones de ley y capacitación pagada.', '8183330000', 'activa'),
  ('Recepcionista', 8000, 'Monterrey Centro', 'Matutino', 'Salud',
   'Recibir a los pacientes, agendar citas por teléfono y organizar expedientes.',
   'Buena ortografía y trato amable. Conocimientos básicos de computadora.',
   'Prestaciones de ley, seguro de gastos médicos menores.', null, 'activa'),
  ('Asesor(a) de tienda', 7200, 'Guadalupe', 'Vespertino', 'Comercio',
   'Orientar a los clientes en la tienda y acomodar mercancía en anaqueles.',
   'Gusto por la atención a clientes. Poder estar de pie por periodos cortos.',
   'Prestaciones de ley y descuento de empleado.', null, 'activa'),
  ('Vigilante de caseta', 9000, 'Apodaca', 'Medio tiempo', 'Seguridad',
   'Controlar la entrada de visitantes y llevar la bitácora de acceso.',
   'Responsabilidad y puntualidad. Saber llenar formatos sencillos.',
   'Prestaciones de ley y uniforme.', '8112223344', 'activa'),
  ('Ayudante de cocina', 6800, 'Santa Catarina', 'Matutino', 'Alimentos',
   'Preparar ingredientes, apoyar en la cocina y mantener limpia el área.',
   'Higiene y gusto por cocinar. No se necesita experiencia.',
   'Prestaciones de ley y comida incluida.', null, 'activa'),
  ('Auxiliar administrativo(a)', 8500, 'Monterrey', 'Medio tiempo', 'Oficina',
   'Archivar documentos, capturar datos y atender llamadas.',
   'Manejo básico de computadora y buena organización.',
   'Prestaciones de ley y horario flexible.', null, 'activa'),
  ('Encargado(a) de limpieza', 6500, 'San Nicolás de los Garza', 'Fines de semana', 'Limpieza',
   'Mantener limpias las áreas comunes del edificio.',
   'Responsabilidad. No se necesita experiencia.',
   'Prestaciones de ley.', null, 'pausada')
) as v(titulo, sueldo, ubicacion, horario, categoria, descripcion, requisitos, prestaciones, telefono, estado);
