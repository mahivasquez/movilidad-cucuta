import React, { useState, useEffect } from "react";
import { 
  View, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, 
  Text, Image, Vibration 
} from "react-native";
import MapView, { Marker, Callout, Polyline } from "react-native-maps";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, db } from "../src/services/firebase";
import { collection, onSnapshot, query, where, doc, getDoc } from "firebase/firestore";
import { getDistance } from "../src/utils/distance";

export default function HomeScreen() {
  const router = useRouter();
  const [location, setLocation] = useState(null);
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("user");
  const [reports, setReports] = useState([]);
  const [filter, setFilter] = useState("all");

  // Rol Admin detectado desde Firestore
  const isAdmin = role === "admin";

  // Colores por tipo de cierre
  const typeColors = {
    obra: "orange",
    accidente: "red",
    evento: "blue",
    emergencia: "purple",
  };

  // Iconos por tipo de cierre
  const typeIcons = {
    obra: "🚧",
    accidente: "❗",
    evento: "🎉",
    emergencia: "⚠️",
  };

  // Detectar usuario y obtener rol
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const ref = doc(db, "users", currentUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setRole(snap.data().role);
        }
      } else {
        setRole("user");
      }
    });
    return unsub;
  }, []);

  // Solicitar permiso de ubicación y obtener coordenadas
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa la ubicación para usar la app.");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // Obtener cierres APROBADOS desde Firestore en tiempo real
  useEffect(() => {
    const q = query(collection(db, "reports"), where("status", "==", "approved"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReports(data);
    });
    return unsubscribe;
  }, []);

  // Vibración leve cuando el usuario se acerca (OPCIONAL)
  useEffect(() => {
    if (!location || reports.length === 0) return;
    const watch = setInterval(() => {
      for (let r of reports) {
        const distance = getDistance(
          location.latitude,
          location.longitude,
          r.startLat ?? r.latitude,
          r.startLng ?? r.longitude
        );
        if (distance < 200) {
          Vibration.vibrate(300);
          break;
        }
      }
    }, 10000);
    return () => clearInterval(watch);
  }, [location, reports]);

  // Redirección a formulario de reporte
  const handleReportPress = () => {
    if (!user) {
      Alert.alert("Inicia sesión", "Debes iniciar sesión para reportar cierres.", [
        { text: "Cancelar", style: "cancel" },
        { text: "Iniciar sesión", onPress: () => router.push("/login") },
      ]);
      return;
    }
    router.push("/report");
  };

  // Botón iniciar/cerrar sesión
  const handleLoginLogout = () => {
    if (user) {
      signOut(auth);
      Alert.alert("Sesión cerrada");
    } else {
      router.push("/login");
    }
  };

  // Si aún no hay ubicación, mostrar cargando
  if (!location) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>

      {/* BOTONES DE FILTROS */}
      <View style={styles.filterContainer}>
        {[
          { key: "all", label: "Todos" },
          { key: "obra", label: "🚧 Obra" },
          { key: "accidente", label: "❗ Accidente" },
          { key: "evento", label: "🎉 Evento" },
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
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
      >
        {/* Renderizar cierres */}
        {reports
          .filter(r => filter === "all" || r.type === filter)
          .filter(r => (r.startLat && r.startLng && r.endLat && r.endLng) || (r.latitude && r.longitude))
          .map((r) => (

            <React.Fragment key={r.id}>

              {/* Línea para cierres largos */}
              {r.startLat && r.endLat && (
                <Polyline
                  coordinates={[
                    { latitude: r.startLat, longitude: r.startLng },
                    { latitude: r.endLat, longitude: r.endLng }
                  ]}
                  strokeWidth={6}
                  strokeColor={typeColors[r.type] || "orange"}
                />
              )}

              {/* MARCADOR */}
       {reports
  .filter(r => filter === "all" || r.type === filter)
  .map((r) => {

    // Coordenada central del cierre
    const latitude = r.startLat && r.endLat ? (r.startLat + r.endLat) / 2 : r.latitude;
    const longitude = r.startLng && r.endLng ? (r.startLng + r.endLng) / 2 : r.longitude;

    return (
      <Marker
        key={r.id}
        coordinate={{ latitude, longitude }}
        onPress={() => console.log("Marcador presionado:", r.id)}
      >
        {/* Ícono dentro del marcador usando CalloutAnchor */}
        <View style={{ alignItems: "center", justifyContent: "center" }}>
          <Text style={{ fontSize: 32 }}>{typeIcons[r.type] || "🚧"}</Text>
        </View>

        <Callout
          onPress={() => router.push(`/details/${r.id}`)}
          style={{ width: 230, padding: 8 }}
        >
          <View>
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              {typeIcons[r.type] || "🚧"} {r.type?.toUpperCase()}
            </Text>

            <Text style={{ marginTop: 1 }}>
              {r.description || "Sin descripción disponible."}
            </Text>

            {r.createdByAdmin ? (
              <Text style={{ marginTop: 4, color: "green" }}>Oficial ✔</Text>
            ) : (
              <Text style={{ marginTop: 4, color: "orange" }}>Reporte de usuario</Text>
            )}

            {r.imageUrl && (
              <Image
                source={{ uri: r.imageUrl }}
                style={{
                  width: 180,
                  height: 100,
                  marginTop: 6,
                  borderRadius: 6,
                  alignSelf: "center",
                }}
                resizeMode="cover"
              />
            )}

            <View
              style={{
                marginTop: 8,
                backgroundColor: "#007bff",
                padding: 6,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: "white", textAlign: "center" }}>
                Ver detalles →
              </Text>
            </View>
          </View>
        </Callout>
      </Marker>
    );
  })
}

   

            </React.Fragment>
        ))}
      </MapView>

      {/* BOTÓN REPORTAR */}
      <TouchableOpacity style={styles.fab} onPress={handleReportPress}>
        <Text style={styles.fabText}>📍 Reportar cierre</Text>
      </TouchableOpacity>

      {/* BOTONES SOLO ADMIN */}
      {isAdmin && (
        <TouchableOpacity style={[styles.fab, { bottom: 90 }]} onPress={() => router.push("/admin/create-closure")}>
          <Text style={styles.fabText}>➕ Crear cierre</Text>
        </TouchableOpacity>
      )}

      {isAdmin && (
        <TouchableOpacity style={[styles.fab, { bottom: 150 }]} onPress={() => router.push("/admin/review-reports")}>
          <Text style={styles.fabText}>✔ Revisar cierres</Text>
        </TouchableOpacity>
      )}

      {/* BOTÓN LOGIN/LOGOUT */}
      <TouchableOpacity style={styles.topButton} onPress={handleLoginLogout}>
        <Text style={styles.topButtonText}>{user ? "Cerrar sesión" : "Iniciar sesión"}</Text>
      </TouchableOpacity>
    </View>
  );
}

/* ESTILOS */
const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  calloutBox: {
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 8,
    maxWidth: 250,
  },
  calloutTitle: {
    fontWeight: "bold",
    fontSize: 16,
  },
  calloutImage: {
    width: 120,
    height: 80,
    marginTop: 6,
    borderRadius: 6,
  },
  calloutButton: {
    marginTop: 8,
    paddingVertical: 6,
    backgroundColor: "#007AFF",
    borderRadius: 6,
  },
  calloutButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  fab: {
    position: "absolute",
    bottom: 25,
    right: 20,
    backgroundColor: "#0066FF",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 30,
  },
  fabText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
  topButton: {
    position: "absolute",
    top: 50,
    right: 20,
    backgroundColor: "#FFFFFF",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  topButtonText: {
    color: "#000",
    fontSize: 13,
    fontWeight: "bold",
  },

  filterContainer: {
    position: "absolute",
    top: 100,
    left: 10,
    right: 10,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 8,
    padding: 6,
    zIndex: 10,
  },
  filterButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#ccc",
    margin: 3,
  },
  filterButtonActive: {
    backgroundColor: "#0066FF",
    borderColor: "#0066FF",
  },
  filterText: {
    fontSize: 12,
    color: "#000",
  },
  filterTextActive: {
    color: "white",
    fontWeight: "bold",
  },
  calloutContainer: {
  backgroundColor: "#ffff",
  borderRadius: 10,
  padding: 10,
  width: 220,
  elevation: 5,
},
calloutTitle: {
  fontWeight: "bold",
  fontSize: 16,
  marginBottom: 3,
},
calloutText: {
  fontSize: 13,
  marginBottom: 3,
},
calloutImage: {
  width: 180,
  height: 100,
  borderRadius: 6,
  marginTop: 5,
},
calloutBtn: {
  marginTop: 8,
  backgroundColor: "#007AFF",
  paddingVertical: 6,
  borderRadius: 6,
},
calloutBtnText: {
  color: "#fff",
  textAlign: "center",
  fontWeight: "bold",
},

});
