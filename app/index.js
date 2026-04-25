import React, { useState, useEffect } from "react";
import {
  View, StyleSheet, ActivityIndicator, Alert,
  TouchableOpacity, Text, Image, Vibration,
} from "react-native";
import MapView, { Marker, Callout, Polyline } from "react-native-maps";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../src/di/container";
import { getDistance }                from "../src/utils/distance";

export default function HomeScreen() {
  const router                    = useRouter();
  const [location, setLocation]   = useState(null);
  const [usuario,  setUsuario]    = useState(null);
  const [cierres,  setCierres]    = useState([]);
  const [filter,   setFilter]     = useState("all");

  // ── Auth: escucha cambios de sesión ───────────────────────
  // Antes: onAuthStateChanged(auth, ...) + getDoc(doc(db, "users", uid))
  // Ahora: una sola línea, el rol ya viene resuelto en el objeto Usuario
  useEffect(() => {
    const unsub = authService.escucharCambiosDeAuth(setUsuario);
    return unsub;
  }, []);

  // ── Cierres: escucha en tiempo real ───────────────────────
  // Antes: onSnapshot(query(collection(db, "reports"), where("status","==","approved")))
  // Ahora: una sola línea
  useEffect(() => {
    const unsub = cierreService.escucharCierresAprobados(setCierres);
    return unsub;
  }, []);

  // ── Ubicación ─────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa la ubicación para usar la app.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // ── Vibración de proximidad ───────────────────────────────
  useEffect(() => {
    if (!location || cierres.length === 0) return;
    const intervalo = setInterval(() => {
      for (const cierre of cierres) {
        const coord = cierre.coordenada;
        const distancia = getDistance(
          location.latitude, location.longitude,
          coord.latitude,    coord.longitude
        );
        if (distancia < 200) { Vibration.vibrate(300); break; }
      }
    }, 10000);
    return () => clearInterval(intervalo);
  }, [location, cierres]);

  // ── Handlers ──────────────────────────────────────────────
  const handleReportPress = () => {
    if (!usuario) {
      Alert.alert("Inicia sesión", "Debes iniciar sesión para reportar cierres.", [
        { text: "Cancelar", style: "cancel" },
        { text: "Iniciar sesión", onPress: () => router.push("/login") },
      ]);
      return;
    }
    router.push("/report");
  };

  const handleLoginLogout = () => {
    if (usuario) {
      authService.cerrarSesion();
      Alert.alert("Sesión cerrada");
    } else {
      router.push("/login");
    }
  };

  if (!location) return <ActivityIndicator style={{ flex: 1 }} />;

  const cieresFiltrados = cierres.filter(
    (c) => filter === "all" || c.tipo === filter
  );

  return (
    <View style={styles.container}>

      {/* FILTROS */}
      <View style={styles.filterContainer}>
        {[
          { key: "all",        label: "Todos"         },
          { key: "obra",       label: "🚧 Obra"       },
          { key: "accidente",  label: "❗ Accidente"  },
          { key: "evento",     label: "🎉 Evento"     },
          { key: "emergencia", label: "⚠️ Emergencia" },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            style={[styles.filterButton, filter === item.key && styles.filterButtonActive]}
            onPress={() => setFilter(item.key)}
          >
            <Text style={[styles.filterText, filter === item.key && styles.filterTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* MAPA */}
      <MapView
        style={styles.map}
        initialRegion={{
          latitude:       location.latitude,
          longitude:      location.longitude,
          latitudeDelta:  0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
      >
        {cieresFiltrados.map((cierre) => {
          const coord = cierre.coordenada; // ← calculado en el modelo Cierre
          return (
            <React.Fragment key={cierre.id}>

              {/* Línea del cierre */}
              {cierre.startLat && cierre.endLat && (
                <Polyline
                  coordinates={[
                    { latitude: cierre.startLat, longitude: cierre.startLng },
                    { latitude: cierre.endLat,   longitude: cierre.endLng   },
                  ]}
                  strokeWidth={6}
                  strokeColor={cierre.color} // ← del modelo, antes typeColors[r.type]
                />
              )}

              {/* Marcador */}
              <Marker coordinate={coord}>
                <View style={{ alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontSize: 32 }}>{cierre.icono}</Text>
                </View>

                <Callout
                  onPress={() => router.push(`/details/${cierre.id}`)}
                  style={{ width: 230, padding: 8 }}
                >
                  <View>
                    <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                      {cierre.icono} {cierre.tipo?.toUpperCase()}
                    </Text>
                    <Text style={{ marginTop: 1 }}>
                      {cierre.descripcion || "Sin descripción disponible."}
                    </Text>
                    {cierre.esOficial() ? (
                      <Text style={{ marginTop: 4, color: "green" }}>Oficial ✔</Text>
                    ) : (
                      <Text style={{ marginTop: 4, color: "orange" }}>Reporte de usuario</Text>
                    )}
                    {cierre.imageUrl && (
                      <Image
                        source={{ uri: cierre.imageUrl }}
                        style={{ width: 180, height: 100, marginTop: 6, borderRadius: 6 }}
                        resizeMode="cover"
                      />
                    )}
                    <View style={{ marginTop: 8, backgroundColor: "#007bff", padding: 6, borderRadius: 6 }}>
                      <Text style={{ color: "white", textAlign: "center" }}>Ver detalles →</Text>
                    </View>
                  </View>
                </Callout>
              </Marker>

            </React.Fragment>
          );
        })}
      </MapView>

      {/* BOTÓN REPORTAR */}
      <TouchableOpacity style={styles.fab} onPress={handleReportPress}>
        <Text style={styles.fabText}>📍 Reportar cierre</Text>
      </TouchableOpacity>

      {/* BOTONES ADMIN */}
      {/* Antes: role === "admin" o email hardcodeado */}
      {/* Ahora: usuario.esAdmin() del modelo Usuario  */}
      {usuario?.esAdmin() && (
        <TouchableOpacity
          style={[styles.fab, { bottom: 90 }]}
          onPress={() => router.push("/admin/create-closure")}
        >
          <Text style={styles.fabText}>➕ Crear cierre</Text>
        </TouchableOpacity>
      )}
      {usuario?.esAdmin() && (
        <TouchableOpacity
          style={[styles.fab, { bottom: 150 }]}
          onPress={() => router.push("/admin/review-reports")}
        >
          <Text style={styles.fabText}>✔ Revisar cierres</Text>
        </TouchableOpacity>
      )}

      {/* LOGIN / LOGOUT */}
      <TouchableOpacity style={styles.topButton} onPress={handleLoginLogout}>
        <Text style={styles.topButtonText}>
          {usuario ? "Cerrar sesión" : "Iniciar sesión"}
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container:          { flex: 1 },
  map:                { flex: 1 },
  fab:                { position: "absolute", bottom: 25, right: 20, backgroundColor: "#0066FF", paddingVertical: 12, paddingHorizontal: 18, borderRadius: 30 },
  fabText:            { color: "white", fontSize: 14, fontWeight: "bold" },
  topButton:          { position: "absolute", top: 50, right: 20, backgroundColor: "#FFFFFF", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  topButtonText:      { color: "#000", fontSize: 13, fontWeight: "bold" },
  filterContainer:    { position: "absolute", top: 100, left: 10, right: 10, flexDirection: "row", flexWrap: "wrap", backgroundColor: "rgba(255,255,255,0.9)", borderRadius: 8, padding: 6, zIndex: 10 },
  filterButton:       { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: "#ccc", margin: 3 },
  filterButtonActive: { backgroundColor: "#0066FF", borderColor: "#0066FF" },
  filterText:         { fontSize: 12, color: "#000" },
  filterTextActive:   { color: "white", fontWeight: "bold" },
});