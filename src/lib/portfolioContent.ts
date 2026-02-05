export const portfolioContent = {
    home: {
        overlay1: {
            headline: "Autonomous Threat Detection.",
            subline: "GeoAI pipeline → alerts → map dashboard.",
        },
        overlay2: {
            headline: "Real-time GPU inference.",
            subline: "YOLOv8 detections from satellite/UAV imagery.",
        },
        overlay3: {
            headline: "Geo-fences & severity rules.",
            subline: "From pixel-space to actionable coordinates.",
        },
    },
    about: {
        title: "About",
        paragraph: "I specialize in engineering production-lean, config-driven Autonomous Threat Detection systems. My focus is on high-performance spatial intelligence pipelines that bridge the gap between massive sensor data and actionable operational insights.",
        highlights: [
            "Event-driven pipeline from ingest → tiles → inference → geo-processing → alerts",
            "Spatial persistence with Postgres + PostGIS",
            "Live ops view via REST + WebSocket/SSE updates",
            "Config-driven thresholds, classes, AOIs, and tiling parameters",
        ],
    },
    services: [
        {
            title: "Geospatial Imagery Ingestion",
            description: "Simulated real-time feeds with storage staging and message events.",
        },
        {
            title: "Tiling & Preprocessing Pipelines",
            description: "Scene tiling (e.g., 1024×1024) with metadata for geo-referencing.",
        },
        {
            title: "GPU Object Detection Integration",
            description: "YOLOv8 inference with clean outputs: boxes, confidence, class labels.",
        },
        {
            title: "Geo-Referencing & Spatial Intelligence",
            description: "Pixel → lat/lon conversion, geometries, and PostGIS persistence.",
        },
        {
            title: "Geo-Fence Rules & Alerting",
            description: "Intersection checks + severity logic with aggregation hooks.",
        },
        {
            title: "Map Dashboards & Live Updates",
            description: "Operational UI with detections, fences, and real-time alerts.",
        },
    ],
    skills: {
        backend: ["Python", "FastAPI", "Pydantic", "REST", "SSE/WebSockets"],
        aiML: ["YOLOv8 (Ultralytics)", "GPU inference", "Model Versioning", "Confidence Thresholds"],
        geospatial: ["PostGIS", "Spatial Queries", "Pixel→Geo Transforms", "Tiling", "AOI/Geo-fences"],
        infraDevOps: ["Docker", "Docker-compose", "Redis Pub/Sub", "Local S3 patterns"],
        frontend: ["React", "Leaflet", "Mapbox GL", "Real-time Layers", "Alert Panels"],
    },
    projects: [
        {
            title: "Autonomous Threat Detection Prototype",
            description: "End-to-end pipeline from imagery ingest to alerts on a live map.",
            tags: ["GeoAI", "YOLOv8", "GPU", "PostGIS"],
        },
        {
            title: "Geo-Fence Alert Rule Engine",
            description: "Config-driven thresholds, intersections, and severity escalation.",
            tags: ["Spatial Rules", "PostGIS", "Event-Driven"],
        },
        {
            title: "Real-Time Ops Map Dashboard",
            description: "Live detections, fences, and alert drill-down via SSE/WebSockets.",
            tags: ["React", "Mapbox/Leaflet", "Realtime"],
        },
        {
            title: "Preprocessing & Tiling Service",
            description: "Scene tiling (1024×1024), overlap, tile metadata for geo transforms.",
            tags: ["Tiling", "Metadata", "Pipelines"],
        },
    ],
    contact: {
        title: "Contact",
        text: "Invite collaboration on geospatial AI, real-time detection pipelines, ops dashboards, rapid prototypes.",
        email: "cyneura25@gmail.com",
        cta: "Start a project",
        secondaryCta: "Request a demo",
        social: ["LinkedIn", "GitHub"],
    },
};
