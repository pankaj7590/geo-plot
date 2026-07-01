<?php

declare(strict_types=1);

namespace GeoPlot;

use Countable;
use IteratorAggregate;
use ArrayIterator;
use Traversable;
use InvalidArgumentException;

/**
 * Represents a collection of geographic points.
 */
class Dataset implements IteratorAggregate, Countable
{
    /**
     * Dataset name.
     *
     * @var string
     */
    protected $name;

    /**
     * Dataset style.
     *
     * Examples:
     * color
     * size
     * opacity
     * icon
     *
     * @var array
     */
    protected $style = [];

    /**
     * @var Point[]
     */
    protected $points = [];

    /**
     * @param string $name
     */
    public function __construct(string $name = 'Dataset')
    {
        $this->name = $name;
    }

    /**
     * Factory.
     */
    public static function make(string $name = 'Dataset'): self
    {
        return new self($name);
    }

    /**
     * Add a point.
     */
    public function add(Point $point): self
    {
        $this->points[] = $point;

        return $this;
    }

    /**
     * Add multiple points.
     *
     * @param Point[] $points
     */
    public function addMany(array $points): self
    {
        foreach ($points as $point) {

            if (!$point instanceof Point) {
                throw new InvalidArgumentException(
                    'Dataset accepts only Point objects.'
                );
            }

            $this->points[] = $point;
        }

        return $this;
    }

    /**
     * Remove all points.
     */
    public function clear(): self
    {
        $this->points = [];

        return $this;
    }

    /**
     * Dataset style.
     */
    public function style(array $style): self
    {
        $this->style = array_merge($this->style, $style);

        return $this;
    }

    /**
     * Dataset name.
     */
    public function getName(): string
    {
        return $this->name;
    }

    /**
     * Dataset style.
     */
    public function getStyle(): array
    {
        return $this->style;
    }

    /**
     * Returns all points.
     *
     * @return Point[]
     */
    public function all(): array
    {
        return $this->points;
    }

    /**
     * Returns dataset as array.
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,

            'style' => $this->style,

            'points' => array_map(function (Point $point) {
                return $point->toArray();
            }, $this->points),
        ];
    }

    /**
     * Number of points.
     */
    public function count(): int
    {
        return count($this->points);
    }

    /**
     * Iterator support.
     */
    public function getIterator(): Traversable
    {
        return new ArrayIterator($this->points);
    }
}