from pathlib import Path
#!/usr/bin/env python3
"""Panel de servicios de desarrollo para Fedora (estilo panel de XAMPP)."""
import subprocess
import sys

from PySide6.QtCore import QTimer
from PySide6.QtWidgets import (
    QApplication, QCheckBox, QGridLayout, QHBoxLayout, QLabel,
    QMessageBox, QPushButton, QVBoxLayout, QWidget,
)

# Nombre visible -> unidades systemd. Agrega aquí los servicios que quieras.
SERVICES = {
    "Apache (httpd)": ["httpd.service"],
    "PHP-FPM": ["php-fpm.service"],
    "MariaDB / MySQL": ["mariadb.service"],
    "Docker": ["docker.socket", "docker.service"],
    "IA local (Ollama + Mi Asistente)": ["ollama.service", "mi-asistente.service"],
    "Open WebUI (Interfaz)": ["container-open-webui.service"],
}

# Servicios que corren en el espacio de usuario (systemctl --user)
USER_SERVICES = ["container-open-webui.service"]


def systemctl(*args, is_user=False):
    cmd = ["systemctl"]
    if is_user:
        cmd.append("--user")
    cmd.extend(args)
    return subprocess.run(cmd, capture_output=True, text=True)


def is_installed(units):
    is_user = any(u in USER_SERVICES for u in units)
    result = systemctl("list-unit-files", "--no-legend", units[-1], is_user=is_user)
    return bool(result.stdout.strip())


def is_active(units):
    is_user = any(u in USER_SERVICES for u in units)
    return systemctl("is-active", "--quiet", units[-1], is_user=is_user).returncode == 0


def is_enabled(units):
    is_user = any(u in USER_SERVICES for u in units)
    return any(systemctl("is-enabled", "--quiet", u, is_user=is_user).returncode == 0 for u in units)


class Panel(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Panel de servicios")
        self.rows = []

        grid = QGridLayout()
        for col, title in enumerate(["Servicio", "Estado", "", "", "", "Al encender el PC"]):
            grid.addWidget(QLabel(f"<b>{title}</b>"), 0, col)

        for i, (name, units) in enumerate(SERVICES.items(), start=1):
            grid.addWidget(QLabel(name), i, 0)
            if not is_installed(units):
                grid.addWidget(QLabel("No instalado"), i, 1)
                continue

            state = QLabel()
            start = QPushButton("Iniciar")
            stop = QPushButton("Detener")
            restart = QPushButton("Reiniciar")
            boot = QCheckBox()

            start.clicked.connect(lambda _=False, u=units: self.run("start", u))
            stop.clicked.connect(lambda _=False, u=units: self.run("stop", u))
            restart.clicked.connect(lambda _=False, u=units: self.run("restart", u))
            boot.clicked.connect(
                lambda checked, u=units: self.run("enable" if checked else "disable", u)
            )

            for col, widget in enumerate([state, start, stop, restart, boot], start=1):
                grid.addWidget(widget, i, col)
            self.rows.append((units, state, start, stop, boot))

        all_start = QPushButton("Iniciar todo")
        all_stop = QPushButton("Detener todo")
        modelos = QPushButton("Actualizar modelos IA")
        modelos.setToolTip("Revisa los modelos de OpenRouter y calibra reemplazos (abre una terminal)")
        modelos.clicked.connect(lambda: subprocess.Popen(
            ["konsole", "--hold", "-e", str(Path.home() / ".local/bin/actualizar-modelos")]))
        all_start.clicked.connect(lambda: self.run_all("start"))
        all_stop.clicked.connect(lambda: self.run_all("stop"))

        bottom = QHBoxLayout()
        bottom.addWidget(modelos)
        bottom.addStretch()
        bottom.addWidget(all_start)
        bottom.addWidget(all_stop)

        layout = QVBoxLayout(self)
        layout.addLayout(grid)
        layout.addLayout(bottom)

        timer = QTimer(self)
        timer.timeout.connect(self.refresh)
        timer.start(3000)
        self.refresh()

    def run(self, action, units, refresh=True):
        order = list(reversed(units)) if action in ("stop", "disable") else units
        is_user = any(u in USER_SERVICES for u in units)
        
        # Para "disable" en Docker, quitamos el .socket del final si existe
        # Un servicio a la vez: polkit no reconoce la unidad si van varias en un comando
        for u in order:
            result = systemctl(action, u, is_user=is_user)
            if result.returncode != 0:
                break
            
        if result.returncode != 0:
            QMessageBox.warning(
                self, "Error",
                result.stderr.strip() or f"No se pudo ejecutar '{action}'.",
            )
        if refresh:
            self.refresh()

    def run_all(self, action):
        for units, *_ in self.rows:
            self.run(action, units, refresh=False)
        self.refresh()

    def refresh(self):
        for units, state, start, stop, boot in self.rows:
            active = is_active(units)
            enabled = is_enabled(units)

            state.setText("● Activo" if active else "○ Detenido")
            state.setStyleSheet(
                f"color: {'#2e7d32' if active else '#c62828'}; font-weight: bold;"
            )
            start.setEnabled(not active)
            stop.setEnabled(active)
            boot.blockSignals(True)
            boot.setChecked(enabled)
            boot.blockSignals(False)


if __name__ == "__main__":
    app = QApplication(sys.argv)
    panel = Panel()
    panel.show()
    sys.exit(app.exec())
