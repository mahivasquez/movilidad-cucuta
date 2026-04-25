import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Alert, ActivityIndicator,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../../src/di/container";
import { crearCierreOficialDTO }      from "../../src/application/dto/CierreDTO";
import { Cierre } from "../../src/domain/models/Cierre";

export default function CreateClosure() {
  const router                          = useRouter();
  const [location,    setLocation]      = useState(null);
  const [startPoint,  setStartPoint]    = useState(null);
  const [endPoint,    setEndPoint]      = useState(null);
  const [tipo,        setTipo]          = useState("obra");
  const [descripcion, setDescripcion]   = useState("");
  const [usuario,     setUsuario]       = useState(null);
  const [loading,     setLoading]       = useState(true);

  // ── Cargar usuario y verificar rol ───────────────────────
  // Antes: const isAdmin = auth.currentUser?.email === "admin@tudominio.com"
  // Ahora: objeto Usuario con método esAdmin()
  useEffect(() => {
    const unsub = authService.escucharCambiosDeAuth((u) => {
      setUsuario(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  // ── Ubicación ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa la ubicación.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // ── Selección de puntos en el mapa ────────────────────────
  const handleMapPress = (e) => {
    const coord = e.nativeEvent.coordinate;
    if (!startPoint)      setStartPoint(coord);
    else if (!endPoint)   setEndPoint(coord);
    else {
      // Reinicia si ya tenía los dos puntos
      setStartPoint(coord);
      setEndPoint(null);
    }
  };

  // ── Guardar cierre ────────────────────────────────────────
  // Antes: addDoc(collection(db, "reports"), { ...datos }) directo
  // Ahora: cierreService.crearCierreOficial(dto)
  // Las validaciones las hace CierreUseCase y lanza DomainException
  const saveClosure = async () => {
    try {
      const dto = crearCierreOficialDTO({
        tipo,
        descripcion,
        startPoint,
        endPoint,
      });
      await cierreService.crearCierreOficial(dto);
      Alert.alert("✅ Cierre oficial creado");
      router.back();
    } catch (error) {
      // PuntosDeRutaRequeridosException o DescripcionRequeridaException
      Alert.alert("Error", error.message);
    }
  };

  // ── Guards ────────────────────────────────────────────────
  if (loading)              return <ActivityIndicator style={{ flex: 1 }} />;
  if (!location)            return <ActivityIndicator style={{ flex: 1 }} />;
  if (!usuario?.esAdmin())  return (
    <View style={styles.centrado}>
      <Text style={styles.sinPermiso}>🚫 No autorizado</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        onPress={handleMapPress}
        initialRegion={{
          latitude:       location.latitude,
          longitude:      location.longitude,
          latitudeDelta:  0.01,
          longitudeDelta: 0.01,
        }}
      >
        {startPoint && <Marker coordinate={startPoint} pinColor="green" />}
        {endPoint   && <Marker coordinate={endPoint}   pinColor="red"   />}
        {startPoint && endPoint && (
          <Polyline
            coordinates={[startPoint, endPoint]}
            strokeWidth={6}
            strokeColor={Cierre.COLORES[tipo] || "orange"} // ← del modelo
          />
        )}
      </MapView>

      <View style={styles.bottomPanel}>

        {/* Instrucción dinámica */}
        <Text style={styles.instruccion}>
          {!startPoint
            ? "📍 Toca el mapa para marcar el inicio del cierre"
            : !endPoint
            ? "📍 Toca el mapa para marcar el fin del cierre"
            : "✅ Ruta marcada — puedes guardar o tocar el mapa para reiniciar"}
        </Text>

        {/* Selector de tipo */}
        <Text style={styles.label}>Tipo de cierre:</Text>
        <View style={styles.typeRow}>
          {Cierre.TIPOS.map((t) => (  // ← Cierre.TIPOS del modelo, antes array hardcodeado
            <TouchableOpacity
              key={t}
              onPress={() => setTipo(t)}
              style={[styles.typeButton, tipo === t && styles.typeButtonActive]}
            >
              <Text style={[styles.typeText, tipo === t && styles.typeTextActive]}>
                {Cierre.ICONOS[t]} {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          placeholder="Descripción del cierre..."
          value={descripcion}
          onChangeText={setDescripcion}
          style={styles.input}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={saveClosure}>
          <Text style={styles.saveText}>💾 Guardar cierre</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centrado:        { flex: 1, justifyContent: "center", alignItems: "center" },
  sinPermiso:      { fontSize: 16, color: "#FF3B30" },
  bottomPanel:     { backgroundColor: "#fff", padding: 10 },
  instruccion:     { fontSize: 13, color: "#555", marginBottom: 8, textAlign: "center" },
  label:           { fontWeight: "bold", marginBottom: 5 },
  typeRow:         { flexDirection: "row", flexWrap: "wrap" },
  typeButton:      { padding: 6, borderRadius: 6, backgroundColor: "#ddd", margin: 4 },
  typeButtonActive:{ backgroundColor: "#007AFF" },
  typeText:        { color: "#000" },
  typeTextActive:  { color: "#fff", fontWeight: "bold" },
  input:           { borderWidth: 1, padding: 8, marginTop: 8, borderRadius: 6 },
  saveBtn:         { backgroundColor: "#28A745", padding: 12, borderRadius: 6, marginTop: 10 },
  saveText:        { textAlign: "center", color: "#fff", fontWeight: "bold" },
  cancelBtn:       { backgroundColor: "#ccc", padding: 8, borderRadius: 6, marginTop: 6 },
  cancelText:      { textAlign: "center" },
});