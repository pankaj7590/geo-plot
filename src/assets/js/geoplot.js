(function (window) {
    'use strict';

    class GeoPlot {

        constructor(config) {

            this.config = config;

            this.container = document.getElementById(config.id);

            if (!this.container) {
                console.error('GeoPlot container not found.');
                return;
            }

            this.canvas = this.container.querySelector('canvas');

            if (!this.canvas) {
                console.error('GeoPlot canvas not found.');
                return;
            }

            this.ctx = this.canvas.getContext('2d');

            this.datasets = config.datasets || [];

            this.padding = 40;
            this.minZoom = config.minZoom || 1;
            this.maxZoom = config.maxZoom || 200;
            this.zoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.isPanning = false;
            this.lastPointer = null;
            this.pointerDown = null;

            this.createControls();
            this.bindInteractions();

            this.resize();

            this.render();

            window.addEventListener('resize', () => {
                this.resize();
                this.render();
            });

        }

        resize() {

            this.canvas.width = this.container.clientWidth;
            this.canvas.height = this.container.clientHeight;
            this.clampPan();

        }

        render() {

            this.clear();

            this.bounds = this.calculateBounds();

            this.drawGrid();

            this.drawPoints();

        }

        clear() {

            this.ctx.clearRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

        }

        calculateBounds() {

            let minLat = Infinity;
            let maxLat = -Infinity;
            let minLng = Infinity;
            let maxLng = -Infinity;

            this.datasets.forEach(dataset => {

                (dataset.points || []).forEach(point => {

                    minLat = Math.min(minLat, point.latitude);
                    maxLat = Math.max(maxLat, point.latitude);

                    minLng = Math.min(minLng, point.longitude);
                    maxLng = Math.max(maxLng, point.longitude);

                });

            });

            if (
                minLat === Infinity ||
                maxLat === -Infinity ||
                minLng === Infinity ||
                maxLng === -Infinity
            ) {
                minLat = 0;
                maxLat = 1;
                minLng = 0;
                maxLng = 1;
            }

            return {
                minLat,
                maxLat,
                minLng,
                maxLng
            };

        }

        project(lat, lng) {
            const base = this.projectBase(lat, lng);

            return this.toViewport(base.x, base.y);

        }

        projectBase(lat, lng) {

            const width = this.canvas.width - this.padding * 2;
            const height = this.canvas.height - this.padding * 2;

            const x = this.padding +

                ((lng - this.bounds.minLng) /
                (this.bounds.maxLng - this.bounds.minLng || 1))

                * width;

            const y = this.padding +

                (1 - ((lat - this.bounds.minLat) /
                (this.bounds.maxLat - this.bounds.minLat || 1)))

                * height;

            return {x, y};

        }

        toViewport(x, y) {

            const centerX = this.canvas.width / 2;
            const centerY = this.canvas.height / 2;

            return {
                x: centerX + (x - centerX) * this.zoom + this.panX,
                y: centerY + (y - centerY) * this.zoom + this.panY
            };

        }

        zoomAt(nextZoom, x, y) {

            const oldZoom = this.zoom;
            const zoom = Math.max(
                this.minZoom,
                Math.min(this.maxZoom, nextZoom)
            );

            if (zoom === oldZoom) {
                return;
            }

            const centerX = this.canvas.width / 2;
            const centerY = this.canvas.height / 2;
            const baseX = (x - centerX - this.panX) / oldZoom;
            const baseY = (y - centerY - this.panY) / oldZoom;

            this.zoom = zoom;
            this.panX = x - centerX - baseX * zoom;
            this.panY = y - centerY - baseY * zoom;

            this.clampPan();
            this.render();

        }

        resetView() {

            this.zoom = 1;
            this.panX = 0;
            this.panY = 0;
            this.render();

        }

        clampPan() {

            if (this.zoom <= 1) {
                this.panX = 0;
                this.panY = 0;
                return;
            }

            const maxPanX = (this.canvas.width * (this.zoom - 1)) / 2;
            const maxPanY = (this.canvas.height * (this.zoom - 1)) / 2;

            this.panX = Math.max(-maxPanX, Math.min(maxPanX, this.panX));
            this.panY = Math.max(-maxPanY, Math.min(maxPanY, this.panY));

        }

        getCanvasPoint(event) {

            const rect = this.canvas.getBoundingClientRect();

            return {
                x: event.clientX - rect.left,
                y: event.clientY - rect.top
            };

        }

        getPointUrl(point) {

            if (point.url) {
                return point.url;
            }

            if (point.meta && (point.meta.url || point.meta.link || point.meta.href)) {
                return point.meta.url || point.meta.link || point.meta.href;
            }

            return null;

        }

        findPointAt(canvasPoint) {

            if (!this.bounds) {
                return null;
            }

            for (let datasetIndex = this.datasets.length - 1; datasetIndex >= 0; datasetIndex--) {

                const dataset = this.datasets[datasetIndex];
                const datasetStyle = dataset.style || {};
                const points = dataset.points || [];
                const size = datasetStyle.size || 6;

                for (let pointIndex = points.length - 1; pointIndex >= 0; pointIndex--) {

                    const point = points[pointIndex];
                    const url = this.getPointUrl(point);

                    if (!url) {
                        continue;
                    }

                    const pointStyle = point.style || {};
                    const radius = pointStyle.size || size;
                    const hitRadius = Math.max(radius, 8);
                    const pixel = this.project(
                        point.latitude,
                        point.longitude
                    );

                    const dx = canvasPoint.x - pixel.x;
                    const dy = canvasPoint.y - pixel.y;

                    if ((dx * dx) + (dy * dy) <= hitRadius * hitRadius) {
                        return {
                            point,
                            url
                        };
                    }

                }

            }

            return null;

        }

        openPointLink(hit) {

            if (!hit || !hit.url) {
                return;
            }

            window.open(hit.url, '_blank', 'noopener');

        }

        updateCursor(event) {

            if (this.isPanning) {
                return;
            }

            const hit = this.findPointAt(this.getCanvasPoint(event));
            this.canvas.classList.toggle('is-clickable', !!hit);

        }

        createControls() {

            this.controls = document.createElement('div');
            this.controls.className = 'geoplot-controls';

            this.zoomInButton = this.createControlButton('+', 'Zoom in');
            this.zoomOutButton = this.createControlButton('-', 'Zoom out');
            this.resetButton = this.createControlButton('Reset', 'Reset view');

            this.controls.appendChild(this.zoomInButton);
            this.controls.appendChild(this.zoomOutButton);
            this.controls.appendChild(this.resetButton);

            this.container.appendChild(this.controls);

        }

        createControlButton(label, title) {

            const button = document.createElement('button');

            button.type = 'button';
            button.textContent = label;
            button.title = title;
            button.setAttribute('aria-label', title);

            return button;

        }

        bindInteractions() {

            this.canvas.addEventListener('wheel', event => {

                event.preventDefault();

                const point = this.getCanvasPoint(event);
                const direction = event.deltaY < 0 ? 1 : -1;
                const factor = direction > 0 ? 1.2 : 1 / 1.2;

                this.zoomAt(this.zoom * factor, point.x, point.y);

            }, {passive: false});

            this.canvas.addEventListener('pointerdown', event => {

                if (event.button !== 0) {
                    return;
                }

                this.isPanning = true;
                this.lastPointer = {
                    x: event.clientX,
                    y: event.clientY
                };
                this.pointerDown = {
                    x: event.clientX,
                    y: event.clientY,
                    canvasPoint: this.getCanvasPoint(event)
                };
                this.canvas.setPointerCapture(event.pointerId);
                this.canvas.classList.add('is-panning');

            });

            this.canvas.addEventListener('pointermove', event => {

                if (!this.isPanning || !this.lastPointer) {
                    this.updateCursor(event);
                    return;
                }

                this.panX += event.clientX - this.lastPointer.x;
                this.panY += event.clientY - this.lastPointer.y;
                this.lastPointer = {
                    x: event.clientX,
                    y: event.clientY
                };

                this.clampPan();
                this.render();

            });

            const endPan = (event, shouldOpenLink) => {

                if (!this.isPanning) {
                    return;
                }

                this.isPanning = false;
                this.lastPointer = null;
                this.canvas.classList.remove('is-panning');

                if (this.canvas.hasPointerCapture(event.pointerId)) {
                    this.canvas.releasePointerCapture(event.pointerId);
                }

                if (shouldOpenLink && this.pointerDown) {
                    const dx = event.clientX - this.pointerDown.x;
                    const dy = event.clientY - this.pointerDown.y;
                    const clickDistance = Math.sqrt((dx * dx) + (dy * dy));

                    if (clickDistance <= 5) {
                        this.openPointLink(
                            this.findPointAt(this.pointerDown.canvasPoint)
                        );
                    }
                }

                this.pointerDown = null;
                this.updateCursor(event);

            };

            this.canvas.addEventListener('pointerup', event => {
                endPan(event, true);
            });
            this.canvas.addEventListener('pointercancel', event => {
                endPan(event, false);
            });
            this.canvas.addEventListener('pointerleave', () => {
                this.canvas.classList.remove('is-clickable');
            });

            this.zoomInButton.addEventListener('click', () => {
                this.zoomAt(
                    this.zoom * 1.25,
                    this.canvas.width / 2,
                    this.canvas.height / 2
                );
            });

            this.zoomOutButton.addEventListener('click', () => {
                this.zoomAt(
                    this.zoom / 1.25,
                    this.canvas.width / 2,
                    this.canvas.height / 2
                );
            });

            this.resetButton.addEventListener('click', () => {
                this.resetView();
            });

        }

        drawGrid() {

            const ctx = this.ctx;

            ctx.save();

            ctx.strokeStyle = "#eeeeee";
            ctx.lineWidth = 1;

            const step = 50;
            const centerX = this.canvas.width / 2;
            const centerY = this.canvas.height / 2;
            const startX = centerX + (0 - centerX) * this.zoom + this.panX;
            const startY = centerY + (0 - centerY) * this.zoom + this.panY;
            const gridStep = step * this.zoom;

            for (let x = startX % gridStep; x <= this.canvas.width; x += gridStep) {

                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.canvas.height);
                ctx.stroke();

            }

            for (let y = startY % gridStep; y <= this.canvas.height; y += gridStep) {

                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(this.canvas.width, y);
                ctx.stroke();

            }

            ctx.restore();

        }

        drawPoints() {

			const ctx = this.ctx;

			this.datasets.forEach(dataset => {

                const datasetStyle = dataset.style || {};
				const color = datasetStyle.color || "#1976d2";
				const size = datasetStyle.size || 6;

				(dataset.points || []).forEach(point => {

                    const pointStyle = point.style || {};

					const pixel = this.project(
						point.latitude,
						point.longitude
					);

                    if (
                        pixel.x < -100 ||
                        pixel.y < -100 ||
                        pixel.x > this.canvas.width + 100 ||
                        pixel.y > this.canvas.height + 100
                    ) {
                        return;
                    }

					// Draw Point
					ctx.beginPath();

					ctx.arc(
						pixel.x,
						pixel.y,
						pointStyle.size || size,
						0,
						Math.PI * 2
					);

					ctx.fillStyle = pointStyle.color || color;
					ctx.fill();

					// Draw Label
					if (point.label) {

						ctx.font = "12px Arial";
						ctx.fillStyle = "#333";
						ctx.textAlign = "left";
						ctx.textBaseline = "middle";

						ctx.fillText(
							point.label,
							pixel.x + (pointStyle.size || size) + 5,
							pixel.y
						);
					}

				});

			});

		}

    }

    window.GeoPlot = GeoPlot;

})(window);
