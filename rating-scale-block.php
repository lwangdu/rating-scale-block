<?php
/**
 * Plugin Name: Rating Scale Block
 * Description: An accessible horizontal rating-scale component (e.g. "No benefits" 1 2 3 4 5 "Substantial benefits") for use in guideline/handbook content. No table markup, so it never trips accessibility checkers looking for table headers.
 * Version: 1.0.1
 * Author: Lobsang Wangdu
 * Text Domain: rating-scale-block
 *
 * @package RatingScaleBlock
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register the block using its metadata (block.json).
 */
function rsb_register_block() {
	register_block_type( __DIR__ );
}
add_action( 'init', 'rsb_register_block' );
