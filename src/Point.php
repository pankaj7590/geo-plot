<?php

declare(strict_types=1);

namespace GeoPlot;

use InvalidArgumentException;

/**
 * Represents a single geographic point.
 *
 * This class is intentionally lightweight and framework-independent.
 */
class Point
{
    /**
     * @var float
     */
    protected $latitude;

    /**
     * @var float
     */
    protected $longitude;

    /**
     * @var string|null
     */
    protected $label;

    /**
     * @var string|null
     */
    protected $id;

    /**
     * @var string|null
     */
    protected $url;

    /**
     * Additional user-defined data.
     *
     * @var array
     */
    protected $meta = [];
	
	protected $type = 'default';
	
    /**
     * Visual options for this point.
     *
     * Supported keys (optional):
     *  - color
     *  - size
     *  - icon
     *  - type
     *  - opacity
     *
     * @var array
     */
    protected $style = [];

    /**
     * Point constructor.
     *
     * @param float       $latitude
     * @param float       $longitude
     * @param string|null $label
     */
    public function __construct(float $latitude, float $longitude, string $label = null)
    {
        $this->setLatitude($latitude);
        $this->setLongitude($longitude);

        $this->label = $label;
    }

    /**
     * Convenient factory.
     */
    public static function make(float $latitude, float $longitude, string $label = null): self
    {
        return new self($latitude, $longitude, $label);
    }

    /**
     * @return $this
     */
    public function id(string $id): self
    {
        $this->id = $id;

        return $this;
    }

    /**
     * Set the URL opened when this point is clicked.
     *
     * @return $this
     */
    public function url(string $url): self
    {
        $this->url = $url;

        return $this;
    }

    /**
     * Alias for url().
     *
     * @return $this
     */
    public function link(string $url): self
    {
        return $this->url($url);
    }

    /**
     * @return $this
     */
    public function style(array $style): self
    {
        $this->style = array_merge($this->style, $style);

        return $this;
    }

    /**
     * Set this point's marker color.
     *
     * @return $this
     */
    public function color(string $color): self
    {
        return $this->style([
            'color' => $color,
        ]);
    }

    /**
     * Highlight this point with a distinct marker color and optional size.
     *
     * @return $this
     */
    public function mark(string $color = '#e53935', ?float $size = null): self
    {
        $style = [
            'color' => $color,
        ];

        if ($size !== null) {
            $style['size'] = $size;
        }

        return $this->style($style);
    }

    /**
     * @return $this
     */
    public function meta(array $meta): self
    {
        $this->meta = array_merge($this->meta, $meta);

        return $this;
    }

    /**
     * @return float
     */
    public function getLatitude(): float
    {
        return $this->latitude;
    }

    /**
     * @return float
     */
    public function getLongitude(): float
    {
        return $this->longitude;
    }

    /**
     * @return string|null
     */
    public function getLabel(): ?string
    {
        return $this->label;
    }

    /**
     * @return string|null
     */
    public function getId(): ?string
    {
        return $this->id;
    }

    /**
     * @return string|null
     */
    public function getUrl(): ?string
    {
        return $this->url;
    }

    /**
     * @return array
     */
    public function getMeta(): array
    {
        return $this->meta;
    }

    /**
     * @return array
     */
    public function getStyle(): array
    {
        return $this->style;
    }

    /**
     * Export point as an array for JSON serialization.
     */
    public function toArray(): array
    {
        return [
            'id'        => $this->id,
            'label'     => $this->label,
            'url'       => $this->url,
            'latitude'  => $this->latitude,
            'longitude' => $this->longitude,
            'style'     => $this->style,
            'meta'      => $this->meta,
        ];
    }

    /**
     * @throws InvalidArgumentException
     */
    protected function setLatitude(float $latitude): void
    {
        if ($latitude < -90 || $latitude > 90) {
            throw new InvalidArgumentException(
                'Latitude must be between -90 and 90.'
            );
        }

        $this->latitude = $latitude;
    }

    /**
     * @throws InvalidArgumentException
     */
    protected function setLongitude(float $longitude): void
    {
        if ($longitude < -180 || $longitude > 180) {
            throw new InvalidArgumentException(
                'Longitude must be between -180 and 180.'
            );
        }

        $this->longitude = $longitude;
    }
}
