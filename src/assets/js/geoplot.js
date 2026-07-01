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

                dataset.points.forEach(point => {

                    minLat = Math.min(minLat, point.latitude);
                    maxLat = Math.max(maxLat, point.latitude);

                    minLng = Math.min(minLng, point.longitude);
                    maxLng = Math.max(maxLng, point.longitude);

                });

            });

            return {
                minLat,
                maxLat,
                minLng,
                maxLng
            };

        }

        project(lat, lng) {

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

        drawGrid() {

            const ctx = this.ctx;

            ctx.save();

            ctx.strokeStyle = "#eeeeee";
            ctx.lineWidth = 1;

            const step = 50;

            for (let x = 0; x <= this.canvas.width; x += step) {

                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.canvas.height);
                ctx.stroke();

            }

            for (let y = 0; y <= this.canvas.height; y += step) {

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

				const color = dataset.style.color || "#1976d2";
				const size = dataset.style.size || 6;

				dataset.points.forEach(point => {

					const pixel = this.project(
						point.latitude,
						point.longitude
					);

					// Draw Point
					ctx.beginPath();

					ctx.arc(
						pixel.x,
						pixel.y,
						point.style.size || size,
						0,
						Math.PI * 2
					);

					ctx.fillStyle = point.style.color || color;
					ctx.fill();

					// Draw Label
					if (point.label) {

						ctx.font = "12px Arial";
						ctx.fillStyle = "#333";
						ctx.textAlign = "left";
						ctx.textBaseline = "middle";

						ctx.fillText(
							point.label,
							pixel.x + (point.style.size || size) + 5,
							pixel.y
						);
					}

				});

			});

		}

    }

    window.GeoPlot = GeoPlot;

})(window);