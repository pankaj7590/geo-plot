# GeoPlot

A lightweight PHP geographic plotting library for visualizing latitude and longitude datasets without map tiles.

Documentation coming soon.

## Marking a point

Use `mark()` to draw one point in a different color:

```php
$dataset->add(
    Point::make(18.5204, 73.8567, 'Selected Hotel')
        ->mark('#e53935', 10)
);
```

You can also set only the marker color:

```php
$dataset->add(
    Point::make(18.5204, 73.8567, 'Selected Hotel')
        ->color('#e53935')
);
```
